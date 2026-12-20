(() => {
  'use strict';
  const one = (selector, parent=document) => parent.querySelector(selector);
  const nav = one('#nav');
  const menu = one('.menu-button');
  const header = one('header');
  const langES = document.documentElement.lang === 'es';
  function setMenu(show) {
    menu.setAttribute('aria-expanded', String(show));
    menu.setAttribute('aria-label',show ? (langES?'Cerrar':'Close') : (langES?'Menú':'Menu'));
    header.classList.toggle('expanded',show);
  }
  menu.hidden = false;
  header.classList.add('enhanced');
  menu.addEventListener('click', () => setMenu(!header.classList.contains('expanded')));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener('focusin', event => {
    if (!header.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && header.classList.contains('expanded')) {
      setMenu(false);
      menu.focus();
    }
  });
  menu.addEventListener('keydown',event=>{
    if (event.key==='Tab' && !event.shiftKey && header.classList.contains('expanded')){
      event.preventDefault();
      one('a',nav).focus();
    }
  });
  // A fixed example. No model, external requests, or customer records are involved.
  const demo = one('#example');
  if (demo) {
    const controls = one('.demo-ctrl',demo);
    const approve = one('[data-approve]',demo);
    const hold = one('[data-hold]',demo);
    const reset = one('[data-reset]',demo);
    const message = one('[data-result]',demo);
    const shipping = one('dd',demo);
    const original = shipping.textContent;
    function updateDemo(decision) {
      const done = decision !== 'reset';
      const approved = decision === 'approve';
      shipping.textContent = approved ? approve.dataset.address : original;
      demo.classList.toggle('synced',approved);
      approve.hidden = hold.hidden = done;
      reset.hidden = !done;
      message.textContent = done ? (approved ? message.dataset.result : message.dataset.held) : '';
      (done ? reset : approve).focus({preventScroll:true});
    }
    approve.addEventListener('click',()=>updateDemo('approve'));
    hold.addEventListener('click',()=>updateDemo('hold'));
    reset.addEventListener('click',()=>updateDemo('reset'));
    controls.hidden = false;
  }
  const form = one('#inquiry');
  const recipient = one('#email-link').textContent;
  const addressButton = one('#copy');
  const copyStatus = one('#copy-status');
  const manual = one('.manual');
  const messageStatus = one('#status');
  const fields = form.elements;
  const field = name => fields.namedItem(name);
  function updatePrompt(){
    field('message').placeholder = field('topic').selectedOptions[0]?.dataset.prompt || '';
  }
  field('topic').addEventListener('input', updatePrompt);
  window.addEventListener('pageshow',updatePrompt);
  updatePrompt();
  form.hidden = false;
  addressButton.hidden = false;
  const chooser = one('.sector-switch');
  if (chooser) {
    const tabs = Array.from(chooser.querySelectorAll('[role=tab]'));
    const picker = one('select',chooser);
    const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
    const compact = window.matchMedia('(max-width:1040px)');
    function selectCase(index){
      picker.selectedIndex = index;
      tabs.forEach((tab,i) => {
        tab.setAttribute('aria-selected', String(i===index));
        tab.tabIndex = i===index ? 0 : -1;
        panels[i].hidden = i!==index;
        panels[i].tabIndex = 0;
        panels[i].setAttribute('role',compact.matches ? 'region' : 'tabpanel');
      });
    }
    tabs.forEach((tab,i)=>{
      tab.addEventListener('click',()=>selectCase(i));
      tab.addEventListener('keydown',event=>{
        const next = {ArrowRight:(i+1)%tabs.length,ArrowLeft:(i+tabs.length-1)%tabs.length,
          Home:0,End:tabs.length-1}[event.key];
        if(typeof next!=='number') return;
        event.preventDefault();
        selectCase(next);
        tabs[next].focus();
      });
    });
    picker.addEventListener('change',()=>selectCase(picker.selectedIndex));
    compact.addEventListener('change',()=>selectCase(picker.selectedIndex));
    chooser.hidden = false;
    selectCase(Math.max(picker.selectedIndex,0));
    window.addEventListener('pageshow',()=>selectCase(Math.max(picker.selectedIndex,0)));

    document.querySelectorAll('a[data-case]').forEach(link=>{
      link.addEventListener('click',event=>{
        if(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        const topic = field('topic');
        let option = one('option[data-industry]',topic);
        if(!option){
          option = document.createElement('option');
          option.dataset.industry = '';
          topic.add(option,1);
        }
        option.textContent = link.dataset.label;
        option.value = link.dataset.case;
        option.dataset.prompt = link.dataset.prompt;
        topic.value = option.value;
        topic.dispatchEvent(new Event('input',{bubbles:true}));
        requestAnimationFrame(()=>field('name').focus({preventScroll:true}));
      });
    });
  }
  async function copy(value, target, words) {
    manual.hidden = true;
    try {
      await navigator.clipboard.writeText(value);
      target.textContent = words.copied;
      if (target===copyStatus) addressButton.classList.add('done');
      setTimeout(() => {
        if (target.textContent === words.copied) target.textContent = target===messageStatus ? instructions : '';
        if (target===copyStatus) addressButton.classList.remove('done');
      }, 2400);
    } catch {
      target.textContent = words.manual;
      manual.value = value;
      manual.rows = target===copyStatus ? 1 : 6;
      manual.hidden = false;
      manual.focus();
      manual.select();
    }
  }
  addressButton.addEventListener('click', () => copy(recipient, copyStatus, addressButton.dataset));
  const subject = () => form.dataset.subject+' — '+field('topic').selectedOptions[0].textContent;
  const body = () => field('message').value.trim()+'\r\n\r\n'+field('name').value.trim()+'\r\n'+field('email').value.trim();
  function validate(){
    for (const key of ['name','message']) {
      const input = field(key);
      input.setCustomValidity(input.value.trim() ? '' : form.dataset.invalid);
    }
    return form.reportValidity();
  }
  const instructions = messageStatus.textContent;
  form.addEventListener('input', e => {
    e.target.setCustomValidity('');
    messageStatus.textContent = instructions;
    manual.hidden = true;
  });
  one('#copy-message').addEventListener('click', () => {
    if(validate()) copy(subject()+'\r\n\r\n'+body(), messageStatus, form.dataset);
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!validate()) return;
    messageStatus.textContent = form.dataset.fallback;
    location.href = 'mailto:'+recipient+'?subject='+encodeURIComponent(subject())+'&body='+encodeURIComponent(body());
  });
})();
