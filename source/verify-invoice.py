"""Offline policy check. Run python3 source/verify-invoice.py with libsepol >= 3.4.
No root, host SELinux changes, or kernel security calls. Only our local CIL is read.
"""
from ctypes import (CDLL, POINTER, byref, c_char_p as string, c_uint16 as u16,
                    c_uint32 as u32, c_int, c_size_t as size, c_void_p as ptr)
from pathlib import Path
import json
import sys

base = Path(__file__).resolve().parent
lib = CDLL("libsepol.so.2")
libc = CDLL(None)
def bind(lib, name, out, *args):
    func = getattr(lib, name)
    func.restype, func.argtypes = out, args
    return func

def checked(name, args, *params):
    rc = bind(lib, name, c_int, *args)(*params)
    if rc:
        raise RuntimeError(f"{name} returned {rc}")

def compile_example(source):
    db, policy, data, length = ptr(), ptr(), ptr(), size()
    bind(lib, "cil_db_init", None, POINTER(ptr))(byref(db))
    try:
        bind(lib, "cil_set_mls", None, ptr, c_int)(db, 0)
        checked("cil_add_file", [ptr, string, string, size], db, b"invoice.cil", source, len(source))
        checked("cil_compile", [ptr], db)
        checked("cil_build_policydb", [ptr, POINTER(ptr)], db, byref(policy))
        checked("sepol_policydb_to_image", [ptr, ptr, POINTER(ptr), POINTER(size)],
                None, policy, byref(data), byref(length))
        fp = bind(libc, "fmemopen", ptr, ptr, size, string)(data, length, b"rb")
        if not fp:
            raise RuntimeError("Cannot open in-memory policy")
        try:
            checked("sepol_set_policydb_from_file", [ptr], fp)
        finally:
            bind(libc, "fclose", c_int, ptr)(fp)
    finally:
        if data:
            bind(libc,"free",None,ptr)(data)
        if policy:
            bind(lib,"sepol_policydb_free",None,ptr)(policy)
        bind(lib, "cil_db_destroy", None, POINTER(ptr))(byref(db))

def sid(context):
    value = u32()
    checked("sepol_context_to_sid", [string, size, POINTER(u32)],
            context, len(context)+1, byref(value))
    return value

def evaluate():
    compile_example((base/'invoice.cil').read_bytes())
    cls = u16()
    checked("sepol_string_to_security_class", [string, POINTER(u16)], b"file", byref(cls))
    source = sid(b"system_u:system_r:assistant_t")
    result = {}
    for name in ('invoice_t','draft_t'):
        target = sid(b'system_u:object_r:' + name.encode())
        result[name] = {}
        for action in ('open','read','write'):
            mask = u32()
            checked("sepol_string_to_av_perm",[u16, string, POINTER(u32)],
                    cls, action.encode(), byref(mask))
            # sepol_av_decision.allowed is the first 32-bit field.
            av = (u32 * 16)()
            checked("sepol_compute_av", [u32,u32,u16,u32,ptr], source,target,cls,mask,av)
            result[name][action] = bool(av[0] & mask.value)
    return result

if __name__ == "__main__":
    path = base / "invoice-decisions.json"
    matrix = evaluate()
    text = json.dumps(matrix, indent=2) + "\n"
    print(text, end="")
    if sys.argv[1:] == ["--generate"]:
        path.write_text(text)
    elif json.loads(path.read_text()) != matrix:
        raise SystemExit("Browser decisions differ from libsepol")

