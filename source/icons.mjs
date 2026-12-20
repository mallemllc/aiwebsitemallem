const paths = {
 platform:'M3 3h18v7H3zM3 14h18v7H3zM6 6.5h.5m-.5 11h.5M11 6.5h6m-6 11h6',
 apps:'M2.5 3h7v7h-7zM14.5 14h7v7h-7zM13 6.5h5V11M11 17.5H6V13',
 data:'M3 6c0-4.6 18-4.6 18 0s-18 4.6-18 0v12c0 4.6 18 4.6 18 0V6M3 12c0 4.6 18 4.6 18 0',
 pipeline:'M4 5c0-3.4 16-3.4 16 0s-16 3.4-16 0V18c0 3.8 16 3.8 16 0V5M4 11.5c0 3.2 16 3.2 16 0',
 shield:'M12 2 3.5 5v6c0 5 3.2 8.3 8.5 11 5.3-2.7 8.5-6 8.5-11V5L12 2zM8.5 11.5l2.4 2.4 4.9-5.2',
 connect:'M8 8 3 13l5 5M16 6l5 5-5 5M14 3l-4 18',
 master:'M12 2 2 7l10 5 10-5-10-5zM2 12l10 5 10-5M2 17l10 5 10-5',
 cloud:'M7 18H6a4.7 4.7 0 0 1-.3-9.4 6.5 6.5 0 0 1 12.6-.1A5 5 0 0 1 18 18h-1.5M9 14l3-3 3 3M12 11v10',
 deploy:'M12 12C9.5 8.3 8.5 7 6 7a5 5 0 0 0 0 10c2.5 0 3.9-1.5 6-5s3.6-5 6-5a5 5 0 0 1 0 10c-2.5 0-3.5-1.2-6-5Z',
 bank:'M2 8 12 2l10 6H2ZM5 11v7m5-7v7m4-7v7m5-7v7M2 21h20',
 health:'M3 5h5V3h8v2h5v16H3V5zM9 13h6m-3-3v6',
 shop:'M4 8h16l1 13H3L4 8ZM8 10V6a4 4 0 0 1 8 0v4',
 screen:'M3 4h18v13H3zM8 21h8m-4-4v4M9 8l-2 2.5L9 13m6-5 2 2.5-2 2.5',
 plus:'M12 5v14M5 12h14', close:'M5 5l14 14M19 5 5 19', menu:'M3 6h18M3 12h18M3 18h18',
 copy:'M9 8h12v13H9zM5 16H3V3h12v2',
 mail:'M2 5h20v14H2zM2 6l10 7 10-7', location:'M19 10q0 5-7 12-7-7-7-12a7 7 0 0 1 14 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
 web:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2q-8 10 0 20 8-10 0-20Z',
 check:'M4 12l5 5L20 6'
}
export const icon=(name,size=24)=>`<svg class="icon ${name}" width="${size}" height="${size}" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
