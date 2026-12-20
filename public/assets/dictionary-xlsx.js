/* Small, dependency-free OOXML workbook writer for the dictionary and aggregate profile. */
(function(root){
  'use strict';
  const node=typeof module!=='undefined'&&module.exports;
  const {types}=node?require('./dictionary-model.js'):root.MallemDictionary;
  const encoder=new TextEncoder();
  const crcTable=Array.from({length:256},(_,n)=>{
    for(let k=0;k<8;k++)n=(n&1)?0xedb88320^(n>>>1):n>>>1;
    return n;
  });
  function crc32(bytes){
    let crc=0xffffffff;
    for(const b of bytes)crc=crcTable[(crc^b)&255]^(crc>>>8);
    return (crc^0xffffffff)>>>0;
  }
  // Only fixed ASCII filenames, stored (uncompressed) entries and a single disk.
  function archive(files){
    const parts=[],directory=[];
    let offset=0;
    function header(length,values){
      const bytes=new Uint8Array(length),view=new DataView(bytes.buffer);
      for(const [at,size,n] of values)view['setUint'+size](at,n,true);
      return bytes;
    }
    for(const [path,raw] of Object.entries(files)){
      const name=encoder.encode(path),body=encoder.encode(raw);
      const metadata=[[4,16,20],[12,16,33],[14,32,crc32(body)],[18,32,body.length],[22,32,body.length],[26,16,name.length]];
      parts.push(header(30,[[0,32,0x04034b50],...metadata]),name,body);
      directory.push(header(46,[[0,32,0x02014b50],[4,16,20],...metadata.map(([at,size,n])=>[at+2,size,n]),[42,32,offset]]),name);
      offset+=30+name.length+body.length;
    }
    const count=directory.length/2,length=directory.reduce((sum,x)=>sum+x.length,0);
    const end=header(22,[[0,32,0x06054b50],[8,16,count],[10,16,count],[12,32,length],[16,32,offset]]);
    const output=new Uint8Array(offset+length+22);
    let at=0;
    for(const part of [...parts,...directory,end]){output.set(part,at);at+=part.length;}
    return output;
  }
  const xml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const pkg='http://schemas.openxmlformats.org/package/2006/relationships';
  const mime='application/vnd.openxmlformats-officedocument.spreadsheetml.';
  const escape=value=>String(value).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g,'')
    .replace(/_x([0-9a-f]{4})_/gi,'_x005F_x$1_').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const styles=xml+`<styleSheet xmlns="${ns}">
    <fonts count="2"><font><sz val="11"/><color rgb="FF182344"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts>
    <fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>
    ${['FF29245E','FFF1F3FC'].map(c=>`<fill><patternFill patternType="solid"><fgColor rgb="${c}"/><bgColor indexed="64"/></patternFill></fill>`).join('')}</fills>
    <borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
    <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
    <cellXfs count="6">${[0,2,0,3,0,3].map((fill,i)=>`<xf numFmtId="${i>=4?10:0}" fontId="${i===1?1:0}" fillId="${fill}" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1" applyNumberFormat="1"><alignment vertical="center" wrapText="1"/></xf>`).join('')}</cellXfs>
    <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
  const letter=i=>String.fromCharCode(65+i);
  function sheet({widths,rows,percent,filter}){
    const range='A1:'+letter(widths.length-1)+rows.length;
    const cols=widths.map((w,j)=>`<col min="${j+1}" max="${j+1}" width="${w}" customWidth="1"/>`).join('');
    const data=rows.map((row,i)=>{
      const lines=Math.max(...row.map((v,j)=>String(v).split('\n').reduce((n,l)=>n+Math.max(1,Math.ceil(l.length/(widths[j]*.8))),0)));
      const cells=row.map((v,j)=>{
        const style=i===0?1:(j===percent?4:2)+(i%2===0?1:0);
        const start=`<c r="${letter(j)}${i+1}" s="${style}"`;
        // Header strings and user edits are always literal text, even if they start with '='.
        if(v===null)return start+'/>';
        if(typeof v==='number')return start+' t="n"><v>'+v+'</v></c>';
        return start+' t="inlineStr"><is><t xml:space="preserve">'+escape(v)+'</t></is></c>';
      }).join('');
      return `<row r="${i+1}" ht="${i?Math.min(405,Math.max(32,lines*17+12)):36}" customHeight="1">${cells}</row>`;
    }).join('');
    return xml+`<worksheet xmlns="${ns}"><dimension ref="${range}"/><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${cols}</cols><sheetData>${data}</sheetData>${filter?`<autoFilter ref="${range}"/>`:''}</worksheet>`;
  }
  function workbook(records,lang,guideRows,industry=''){
    const es=lang==='es',i=es?1:0;
    const sheets=[
      {name:es?'Diccionario de datos':'Data Dictionary',widths:[26,28,50,22,48,23],filter:true,rows:[
        es?['Columna original','Término de negocio','Descripción','Tipo de dato','Regla de calidad sugerida','Revisión']:['Source column','Business term','Description','Data type','Suggested quality rule','Review status'],
        ...records.map(r=>[r.field,r.term,r.description,types[r.type][i],r.rule,r.reviewed?(es?'Revisado':'Reviewed'):(es?'Pendiente':'Needs review')])]},
      {name:es?'Perfil de columnas':'Column Profile',widths:[28,15,19,17,19,21],percent:5,filter:true,rows:[
        es?['Columna original','Filas','Con valor','En blanco','Valores distintos','Completitud']:['Source column','Rows','Populated','Blank','Distinct values','Completeness'],
        ...records.map(r=>[r.field,r.total,r.filled,r.total-r.filled,r.distinct,r.total?r.filled/r.total:null])]},
      {name:es?'Guía':'Guide',widths:[28,84],rows:guideRows??(es?[
        ['Mallem LLC','Cómo usar este diccionario de datos'],
        ['Sugerencias','Un modelo local compara los nombres de las columnas con ejemplos etiquetados. Las definiciones y reglas son propuestas editables.'],
        ['Revisión','Una marca de revisión refleja la elección del usuario. Confirme significados, claves, unidades y reglas con el responsable de los datos.'],
        ['Tipos','Los tipos se estiman a partir de los nombres y los datos disponibles. Se conservan los códigos como texto. Revise las fechas y los separadores decimales.'],
        ['Perfil','Solo se cuentan filas de datos. Los espacios al inicio y al final se ignoran. Los valores distintos excluyen los blancos y distinguen mayúsculas.'],
        ['Completitud','Filas con valor divididas por las filas de datos. Se deja en blanco si solo hay encabezados. Un campo completo puede contener errores.'],
        ['Privacidad','Este libro incluye nombres de columna, textos editados y recuentos agregados. Revíselo antes de compartirlo.']
      ]:[
        ['Mallem LLC','Using your data dictionary'],
        ['Suggestions','A local model compares column names with labeled examples. The definitions and quality rules are editable proposals.'],
        ['Review','Reviewed means the user marked the entry as reviewed. Confirm meanings, keys, units and rules with the data owner.'],
        ['Types','Types are estimated from headers and available values. Identifiers are treated as text. Check date formats and decimal separators.'],
        ['Profile','Counts cover data rows only. Leading and trailing spaces are ignored. Distinct counts exclude blanks and are case sensitive.'],
        ['Completeness','Populated rows divided by data rows. Blank for a header-only file. A populated value may still be incorrect.'],
        ['Privacy','This workbook contains column names, edits and aggregate counts. Review these before sharing.']
      ])}
    ];
    if(industry){
      const dictionary=sheets[0];
      dictionary.widths.push(29,30,27);
      dictionary.rows[0].push(...(es?['Diccionario de origen','Campo de referencia','Base de la sugerencia']:['Source dictionary','Reference field','Match basis']));
      records.forEach((r,j)=>{
        dictionary.rows[j+1].push(r.source||(r.matched?(es?'Glosario general':'General glossary'):''),
          r.reference||'',r.basis+(r.edited?(es?' · Editado':' · Edited'):''));
      });
      sheets[2].rows.splice(1,1,
        [es?'Selección':'Selection',industry],
        [es?'Sugerencias':'Suggestions',es?'Se compara cada encabezado con los campos, términos y sinónimos del sector. Si no hay coincidencia, se usa el glosario general o se solicita una definición.':'Headers are matched to industry fields, terms and synonyms. Unmatched headers use the general glossary or need a definition.'],
        [es?'Reglas':'Rules',es?'Estas reglas son propuestas. No se han ejecutado en el archivo. Confirme los valores permitidos y los campos relacionados.':'These rules are suggestions. They have not been run against the file. Verify allowed values and related fields.']);
      if(records.some(r=>r.topic==='drug-safety'))sheets[2].rows.push([es?'Farmacovigilancia':'Drug Safety',
        es?'Los códigos del ejemplo son locales. Un especialista debe revisar los datos antes de cualquier uso regulatorio.':'The example codes are local. A safety specialist should review the data before any regulatory use.']);
    }
    const files={};
    const entries=[['styles','styles.xml'],...sheets.map((_,j)=>['worksheet','worksheets/sheet'+(j+1)+'.xml'])];
    files['[Content_Types].xml']=xml+`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${mime}sheet.main+xml"/>${entries.map(([type,path])=>`<Override PartName="/xl/${path}" ContentType="${mime}${type}+xml"/>`).join('')}</Types>`;
    files['_rels/.rels']=xml+`<Relationships xmlns="${pkg}"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`;
    files['xl/workbook.xml']=xml+`<workbook xmlns="${ns}" xmlns:r="${rel}"><sheets>${sheets.map(({name},j)=>`<sheet name="${name}" sheetId="${j+1}" r:id="rId${j+2}"/>`).join('')}</sheets></workbook>`;
    files['xl/_rels/workbook.xml.rels']=xml+`<Relationships xmlns="${pkg}">${entries.map(([type,path],j)=>`<Relationship Id="rId${j+1}" Type="${rel}/${type}" Target="${path}"/>`).join('')}</Relationships>`;
    files['xl/styles.xml']=styles;
    sheets.forEach((s,j)=>{files['xl/worksheets/sheet'+(j+1)+'.xml']=sheet(s);});
    return archive(files);
  }
  if(node)module.exports={workbook};
  else root.MallemExcel={workbook};
})(globalThis);
