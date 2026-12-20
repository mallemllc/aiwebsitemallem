Name:           orders-logcheck
Version:        1.0.0
Release:        1
Summary:        Report filesystem usage for /var/log
License:        LicenseRef-Internal
Source0:        %{name}
BuildArch:      noarch
Requires:       /usr/bin/df

%description
Read-only capacity check for the filesystem containing /var/log.

%install
install -D -m 0755 %{SOURCE0} %{buildroot}%{_bindir}/%{name}

%check
tool=%{buildroot}%{_bindir}/%{name}
test -x "$tool"
test "$("$tool" --version)" = "%{name} %{version}"

%files
%{_bindir}/%{name}
