import type { LinkDescriptor } from 'react-router';
export function localeLinks(path:string):LinkDescriptor[]{const clean=path.replace(/^\/ar(?=\/|$)/,'')||'/';return [{rel:'alternate',hrefLang:'en',href:clean},{rel:'alternate',hrefLang:'ar',href:'/ar'+(clean==='/'?'':clean)},{rel:'alternate',hrefLang:'x-default',href:clean}];}
