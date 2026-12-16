import { gsap } from 'gsap'

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const header = document.querySelector('header')!
const drawer = document.querySelector<HTMLDialogElement>('#drawer')!
const toggle = document.querySelector<HTMLButtonElement>('.hamburger')!
const drawerTop = drawer.querySelector<HTMLElement>('.drawer-top')!
const brand = header.querySelector<HTMLAnchorElement>('.brand')!
const drawerContent = drawer.querySelector<HTMLElement>('.drawer-content')!
const [menuLabel,closeLabel] = toggle.querySelectorAll('.hamburger-labels span')
const [topLine,middleLine,bottomLine] = toggle.querySelectorAll('.hamburger-icon i')
const bar = document.querySelector<HTMLElement>('.mobile-bar')!
const reserve = document.querySelector<HTMLElement>('#reserve')!

function updateHeader() {
  header.classList.toggle('scrolled', scrollY > 32)
  const hidden = reserve.getBoundingClientRect().top < innerHeight * .66
  bar.classList.toggle('hide', hidden)
  bar.inert = hidden
}
updateHeader()
window.addEventListener('scroll',updateHeader,{passive:true})
window.addEventListener('resize',updateHeader)

let pendingAnchor = ''
const drawerBackground = getComputedStyle(drawer).backgroundColor
const drawerMotion = gsap.timeline({
  paused:true,
  defaults:{ease:'sine.inOut'},
  onReverseComplete:finishDrawerClose,
})
drawerMotion
  .fromTo(drawer,{backgroundColor:'transparent'},{backgroundColor:drawerBackground,duration:.48},0)
  .fromTo(drawerContent,{opacity:0},{opacity:1,duration:.4},.08)
  .fromTo(topLine,{y:-6,rotation:0},{y:0,rotation:45,duration:.42},0)
  .fromTo(middleLine,{scaleX:1,opacity:1},{scaleX:0,opacity:0,duration:.22},0)
  .fromTo(bottomLine,{y:6,rotation:0},{y:0,rotation:-45,duration:.42},0)
  .fromTo(menuLabel,{opacity:1},{opacity:0,duration:.18},.04)
  .fromTo(closeLabel,{opacity:0},{opacity:1,duration:.24},.18)

function setDrawerExpanded(expanded:boolean) {
  toggle.setAttribute('aria-expanded',String(expanded))
  toggle.setAttribute('aria-label',expanded?'メニューを閉じる':'メニューを開く')
}

function openDrawer() {
  pendingAnchor = ''
  if (!drawer.open) {
    drawerTop.append(brand,toggle)
    drawer.showModal()
    drawer.scrollTop = 0
    toggle.focus({preventScroll:true})
  }
  drawerContent.inert = false
  setDrawerExpanded(true)
  if (reduced.matches) drawerMotion.pause().progress(1,true)
  else drawerMotion.play()
}

function finishDrawerClose() {
  if (!drawer.open) return
  drawer.close()
  header.prepend(brand)
  header.append(toggle)
  toggle.focus({preventScroll:true})
  if (pendingAnchor) {
    window.location.hash = pendingAnchor
    pendingAnchor = ''
  }
}

function closeDrawer(immediate = false) {
  if (!drawer.open) return
  toggle.focus({preventScroll:true})
  setDrawerExpanded(false)
  drawerContent.inert = true
  if (immediate || reduced.matches || drawerMotion.progress() === 0) {
    drawerMotion.pause().progress(0,true)
    finishDrawerClose()
  } else {
    drawerMotion.reverse()
  }
}

toggle.addEventListener('click',()=>{
  if (toggle.getAttribute('aria-expanded') === 'true') closeDrawer()
  else openDrawer()
})
drawer.addEventListener('cancel',event=>{
  event.preventDefault()
  closeDrawer()
})
drawer.addEventListener('click',event=>{
  const link = event.target instanceof Element ? event.target.closest('a') : null
  const href = link?.getAttribute('href')
  if (!href?.startsWith('#') || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  pendingAnchor = href
  closeDrawer()
})
matchMedia('(min-width:1141px)').addEventListener('change',event=>{
  if (event.matches) closeDrawer(true)
})
reduced.addEventListener('change',event=>{
  if (!event.matches || !drawer.open) return
  if (toggle.getAttribute('aria-expanded') === 'true') drawerMotion.pause().progress(1,true)
  else closeDrawer(true)
})

const rail = document.querySelector<HTMLElement>('.products .rail')!
document.querySelectorAll('.arrows button').forEach((button,i)=>{
  button.addEventListener('click',()=>{
    const last = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 2
    const distance = rail.children[1].getBoundingClientRect().left - rail.children[0].getBoundingClientRect().left
    const left = i ? (last ? 0 : rail.scrollLeft + distance)
      : (rail.scrollLeft < 2 ? rail.scrollWidth : rail.scrollLeft - distance)
    rail.scrollTo({left,behavior:reduced.matches?'instant':'smooth'})
  })
})

const slides = Array.from(document.querySelectorAll<HTMLImageElement>('.slides img'))
const controls = document.querySelector<HTMLElement>('.controls')!
const pause = controls.querySelector('button.pause')!
const count = controls.querySelector('.count')!
const meter = controls.querySelector<HTMLElement>('.meter i')!
let current = 0
let stopped = reduced.matches
let timer:number | undefined
controls.hidden = false

function display(index:number) {
  const previous = current
  current = (index + slides.length) % slides.length
  slides.forEach((image,i)=>{
    const active = current === i
    image.setAttribute('aria-hidden',String(!active))
    // Keep the outgoing photo opaque behind the incoming frame.
    gsap.killTweensOf(image,'opacity')
    image.style.zIndex = active ? '2' : i===previous ? '1' : '0'
    if(active && previous!==current) {
      gsap.fromTo(image,{opacity:0},{opacity:1,duration:reduced.matches?0:1.15,ease:'sine.inOut'})
    } else {
      gsap.set(image,{opacity:active || i===previous ? 1 : 0})
    }
    if(active && !reduced.matches && !stopped) {
      gsap.fromTo(image,{scale:1.045},{scale:1,duration:8.5,ease:'sine.out',overwrite:'auto'})
    }
  })
  count.textContent = String(current+1).padStart(2,'0')
  meter.style.width = (current+1)*100/slides.length+'%'
}

function schedule() {
  window.clearInterval(timer)
  pause.classList.toggle('stopped',stopped)
  pause.setAttribute('aria-label',stopped?'自動再生を開始':'自動再生を停止')
  if(stopped || document.hidden) {
    gsap.killTweensOf(slides,'scale')
    return
  }
  timer = window.setInterval(()=>display(current+1),7200)
}
for (const [selector,step] of [['.prev',-1],['.next',1]] as const) {
  controls.querySelector(selector)!.addEventListener('click',()=>{
    display(current+step)
    schedule()
  })
}
pause.addEventListener('click',()=>{stopped=!stopped; schedule()})
document.addEventListener('visibilitychange',schedule)
reduced.addEventListener('change',()=>{stopped=reduced.matches; schedule()})
display(0)
schedule()
