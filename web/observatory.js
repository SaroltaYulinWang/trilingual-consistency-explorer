/** Presentation only. No imports, application state, fetches, URL changes or research operations. */
const heroFor=element=>element.closest('.optical-hero');
document.addEventListener('input',event=>{if(!event.target.matches('[data-optical-distance]'))return;heroFor(event.target)?.querySelector('.optical-art')?.style.setProperty('--optical-spread',`${Number(event.target.value)}px`);});
document.addEventListener('click',event=>{
 const button=event.target.closest('[data-optical-replay],[data-optical-pause]');if(!button)return;
 const hero=heroFor(button);if(!hero)return;
 const animations=()=>[...hero.querySelectorAll('.optical-art *')].flatMap(e=>e.getAnimations());
 if(button.hasAttribute('data-optical-replay')){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;hero.classList.remove('optical-paused');for(const animation of animations()){animation.currentTime=0;animation.play();}const pause=hero.querySelector('[data-optical-pause]');pause.setAttribute('aria-pressed','false');pause.querySelector('span').textContent=pause.dataset.pauseLabel;}
 else{const paused=button.getAttribute('aria-pressed')!=='true';button.setAttribute('aria-pressed',String(paused));button.querySelector('span').textContent=paused?button.dataset.resumeLabel:button.dataset.pauseLabel;hero.classList.toggle('optical-paused',paused);for(const animation of animations())paused?animation.pause():animation.play();}
});
