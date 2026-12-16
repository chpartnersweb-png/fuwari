import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

const page = document.documentElement
const hasLoader = page.hasAttribute('data-page-loading')
const minimumLoadingTime = 1400
const heroImageDeadline = 2300
const wait = (duration:number)=>new Promise<void>(resolve=>window.setTimeout(resolve,duration))
const pageReveal = hasLoader
  ? Promise.all([
      wait(Math.max(0,minimumLoadingTime-performance.now())),
      Promise.race([
        document.querySelector<HTMLImageElement>('.slides img')?.decode().catch(()=>{}) ?? Promise.resolve(),
        wait(Math.max(0,heroImageDeadline-performance.now())),
      ]),
    ]).then(()=>page.removeAttribute('data-page-loading'))
  : Promise.resolve()

const media = gsap.matchMedia()
media.add('(prefers-reduced-motion: no-preference)',()=>{
  let active = true
  const entranceTimeline = hasLoader && gsap.timeline({paused:true,defaults:{ease:'power2.out'}})
    .from('header .brand',{opacity:0,y:-5,duration:.65})
    .from('.visual',{opacity:0,duration:1.05},.08)
    .from('.hero-copy > .kicker, h1 span, .hero-copy .lead, .hero-copy .button',
      {opacity:0,y:16,duration:.85,stagger:.115},.2)
    .fromTo('.sprig',
      {opacity:0,'--sprig-angle':'-3deg'},
      {opacity:1,'--sprig-angle':'8deg',duration:1.5,ease:'sine.out'},.4)
  if (entranceTimeline) {
    void pageReveal.then(()=>{if (active) entranceTimeline.play()})
  }

  const entrance = (trigger:Element)=>({trigger,start:'top 92%',once:true})
  document.querySelectorAll('.rise').forEach(el=>{
    gsap.from(el,{scrollTrigger:entrance(el),opacity:0,y:24,duration:.9,ease:'power2.out'})
  })
  document.querySelectorAll('.reveal').forEach(el=>{
    gsap.fromTo(el,{clipPath:'inset(0 0 100% 0)'},{
      clipPath:'inset(0 0 0% 0)',duration:1.25,ease:'power3.out',scrollTrigger:entrance(el)
    })
  })
  document.querySelectorAll('.drift').forEach(el=>{
    gsap.fromTo(el,{scale:1.13,yPercent:-5},{yPercent:5,ease:'none',
      scrollTrigger:{trigger:el.parentElement,start:'top bottom',end:'bottom top',scrub:true}})
  })
  gsap.fromTo('.steps',{'--progress':0},{'--progress':1,ease:'none',
    scrollTrigger:{trigger:'.steps',start:'top 85%',end:'bottom 55%',scrub:.4}})
  document.fonts.ready.then(()=>ScrollTrigger.refresh())
  return ()=>{active = false}
})

media.add('(prefers-reduced-motion: no-preference) and (pointer:fine)',()=>{
  const lenis = new Lenis({lerp:.12,anchors:true,prevent:()=>document.querySelector('dialog[open]') !== null})
  lenis.on('scroll',ScrollTrigger.update)
  const frame = (seconds:number)=>lenis.raf(seconds*1000)
  gsap.ticker.add(frame)
  return ()=>{gsap.ticker.remove(frame);lenis.destroy()}
})

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')

document.querySelectorAll<HTMLDetailsElement>('#faq details, .facial-method').forEach(item=>{
  const summary = item.querySelector('summary')!
  let expanded = item.open
  let animation: gsap.core.Tween | undefined

  function finish() {
    animation = undefined
    item.open = expanded
    item.style.removeProperty('height')
    item.style.removeProperty('overflow')
    item.removeAttribute('data-closing')
    ScrollTrigger.refresh()
  }

  summary.addEventListener('click',event=>{
    event.preventDefault()
    expanded = !expanded
    const startingHeight = item.getBoundingClientRect().height
    animation?.kill()
    if (reduceMotion.matches) {
      finish()
      return
    }

    item.style.removeProperty('height')
    item.open = expanded
    const endingHeight = item.getBoundingClientRect().height
    // Keep the answer visible until the closing animation reaches the summary.
    item.open = true
    item.toggleAttribute('data-closing',!expanded)
    item.style.height = startingHeight + 'px'
    item.style.overflow = 'hidden'
    animation = gsap.to(item,{
      height:endingHeight,
      duration:.36,
      ease:'power2.inOut',
      onComplete:finish,
    })
  })

  reduceMotion.addEventListener('change',()=>{
    if (reduceMotion.matches && animation) {
      animation.kill()
      finish()
    }
  })
})
