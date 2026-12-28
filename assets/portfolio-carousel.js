import {j as h, r as React, c as root, P as PasswordGate, p as projects} from './case-study-BXh7wzd6.js';

const keys = ['reel','empower','cfa','motive','chg'];
const previews = {
  empower: {
    text: 'helps millions of people make smarter financial decisions across retirement, brokerage, and savings products. I led the redesign of its core dashboard and account architecture—rebuilding the information structure, simplifying complex workflows, and creating a scalable system of cards, charts, and navigation patterns that improve clarity across the entire platform.',
    metrics: [['40%','Less Navigation Friction'],['55%','Clearer Information'],['30%','Faster Decisions']]
  },
  cfa: {
    text: 'partnered with me to lead data visualization updates across its internal platforms. I focused on UX strategy, data visualization, and component design to unify the experience, clarify operational workflows, and support more informed decisions for restaurant leaders.',
    metrics: [['25%','More Workflow Consistency'],['30%','Quicker Issue Resolution'],['40%','Faster Insights']]
  },
  motive: {
    text: 'helps fleets operate safely and efficiently. I led mobile product strategy, design, and research, modernizing manual workflows and building a scalable mobile design system.',
    website: 'https://gomotive.com',
    metrics: [['50%','Driver Productivity'],['20%','Potential engineering time savings'],['50%','Faster Roadside Inspections']]
  },
  chg: {
    text: 'helps healthcare organizations connect with providers. I led the design of CHG Connect, a platform that helps hospital groups track providers, manage documentation, and prepare them for assignments.',
    website: 'https://chghealthcare.com',
    metrics: [['70%','Communication Efficiency'],['75%','Faster Provider Preparedness'],['95%','Calendars Digitized']]
  }
};
const title = key => key === 'reel' ? 'Portfolio reel' : projects[key].name;
const readIndex = () => Math.max(0,keys.indexOf(location.hash.slice(1)));
const chevron = direction => h.jsx('svg',{viewBox:'0 0 24 24','aria-hidden':true,children:h.jsx('path',{d:direction < 0 ? 'm15 18-6-6 6-6' : 'm9 18 6-6-6-6'})});

function Project({projectKey}) {
  const p=projects[projectKey], preview=previews[projectKey];
  return h.jsxs('article',{className:'carousel-project'+(!p.portrait?' carousel-project-wide':''),children:[
    h.jsxs('div',{className:'carousel-project-copy',children:[
      h.jsx('div',{className:'carousel-logo-box','data-brand':projectKey,children:h.jsx('img',{className:'carousel-project-logo',src:p.logo,alt:p.name})}),
      h.jsxs('p',{className:'carousel-project-intro',children:[
        preview.website ? h.jsx('a',{href:preview.website,target:'_blank',rel:'noopener noreferrer',children:h.jsx('strong',{children:p.name})}) : h.jsx('strong',{children:p.name}),
        ' '+preview.text
      ]}),
      h.jsx('a',{className:'portfolio-resume carousel-case-cta',href:'/'+projectKey+'/?from=carousel',children:'Case study preview'+(p.nda?' · NDA':'')}),
      h.jsx('dl',{className:'carousel-metrics',children:preview.metrics.map(([value,label])=>h.jsxs('div',{children:[h.jsx('dt',{children:value}),h.jsx('dd',{children:label})]},label))})
    ]}),
    h.jsx('figure',{className:'carousel-project-art',children:h.jsx('img',{src:projectKey==='chg'?'/media/2k5nWgiOE6IuAheRf4eow9UHwaY-4e105a5a.png':p.hero,alt:p.heroAlt})})
  ]});
}
function Reel(){
  return h.jsxs('section',{className:'carousel-reel',children:[
    h.jsxs('div',{className:'carousel-video-placeholder',role:'img','aria-label':'Portfolio video placeholder — coming soon',children:[
      h.jsx('svg',{viewBox:'0 0 48 48','aria-hidden':true,children:h.jsx('path',{d:'M19 13v22l17-11Z'})}),
      h.jsx('span',{children:'Portfolio video · Coming soon'})
    ]}),
    h.jsx('p',{children:'Senior Product Designer · Strategy, systems & experiences'})
  ]});
}
function Carousel(){
  const [slide,setSlide]=React.useState(()=>({index:readIndex(),previous:null,direction:1,generation:0}));
  const {index,previous,direction,generation}=slide;
  const touch=React.useRef(null);
  const slideRef=React.useRef(null);
  const key=keys[index];
  function move(next){
    const n=Math.max(0,Math.min(keys.length-1,next));
    if(n===index)return;
    location.hash=keys[n];
  }
  React.useEffect(()=>{
    const update=()=>{
      const n=readIndex();
      setSlide(s=>n===s.index?s:{index:n,previous:s.index,direction:n>s.index?1:-1,generation:s.generation+1});
    };
    window.addEventListener('hashchange',update);
    return()=>window.removeEventListener('hashchange',update);
  },[]);
  React.useEffect(()=>{
    if(previous===null)return;
    const timer=window.setTimeout(()=>setSlide(s=>s.generation===generation?{...s,previous:null}:s),400);
    return()=>window.clearTimeout(timer);
  },[previous,generation]);
  React.useEffect(()=>{
    document.title=title(key)+' | Derek Johnson · Carousel';
    if(slideRef.current)slideRef.current.scrollTop=0;
  },[key]);
  React.useEffect(()=>{
    const onKey=e=>{
      if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target.closest?.('input, textarea, select, [contenteditable], .portfolio-version-switch'))return;
      if(document.querySelector('.version-switch-trigger[aria-expanded="true"]'))return;
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(index+(e.key==='ArrowLeft'?-1:1));}
      else if(e.key==='Home'||e.key==='End'){e.preventDefault();move(e.key==='Home'?0:keys.length-1);}
    };
    document.addEventListener('keydown',onKey);
    return()=>document.removeEventListener('keydown',onKey);
  },[index]);
  const button=(direction)=>h.jsx('button',{type:'button',className:'carousel-arrow carousel-arrow-'+(direction<0?'prev':'next'),disabled:direction<0?index===0:index===keys.length-1,'aria-label':direction<0?'Previous slide':'Next slide',onClick:()=>move(index+direction),children:chevron(direction)});
  const renderSlide=k=>k==='reel'?h.jsx(Reel,{}):h.jsx(Project,{projectKey:k});
  return h.jsxs('div',{className:'carousel-shell',children:[
    h.jsx('header',{className:'portfolio-nav',children:h.jsxs('nav',{'aria-label':'Portfolio navigation',children:[
      h.jsx('a',{href:'#reel',className:'carousel-name',children:'Derek Johnson'}),
      h.jsx('div',{className:'portfolio-nav-links',children:keys.slice(1).map(k=>h.jsx('a',{href:'#'+k,'aria-current':key===k?'page':undefined,children:projects[k].nav},k))}),
      h.jsx('a',{className:'portfolio-resume',href:'/media/lez8k0Srv7roHkGn3T6Ufq4cGw.pdf',download:'Derek-Johnson-Resume.pdf',children:'Resume'})
    ]})}),
    h.jsxs('main',{className:'carousel-main','aria-label':'Portfolio carousel','aria-roledescription':'carousel',children:[
      button(-1),
      h.jsx('div',{className:'carousel-viewport',ref:slideRef,onTouchStart:e=>{const t=e.touches[0];touch.current=e.touches.length===1?[t.clientX,t.clientY]:null;},onTouchCancel:()=>touch.current=null,onTouchEnd:e=>{if(!touch.current)return;const t=e.changedTouches[0];const [x,y]=touch.current;touch.current=null;const dx=t.clientX-x,dy=t.clientY-y;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.35)move(index+(dx<0?1:-1));},children:[previous!==null?h.jsx('div',{className:'carousel-slide-out','aria-hidden':true,ref:node=>{if(node)node.inert=true;},style:{'--slide-direction':direction},children:renderSlide(keys[previous])},'out-'+generation):null,h.jsx('div',{className:'carousel-slide'+(generation?' carousel-slide-in':''),style:{'--slide-direction':direction},role:'group','aria-roledescription':'slide','aria-label':title(key)+' ('+(index+1)+' of '+keys.length+')',children:renderSlide(key)},key)]}),
      button(1),
      h.jsx('div',{className:'carousel-pagination','aria-label':'Choose a slide',children:keys.map((k,n)=>h.jsx('button',{type:'button','aria-label':title(k),'aria-current':n===index?'true':undefined,onClick:()=>move(n),children:h.jsx('span',{})},k))}),
      h.jsx('span',{className:'carousel-sr-only',role:'status',children:title(key)+' — '+(index+1)+' of '+keys.length})
    ]})
  ]});
}
root.createRoot(document.getElementById('app')).render(h.jsx(PasswordGate,{children:h.jsx(Carousel,{})}));
