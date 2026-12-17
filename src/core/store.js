/* armazenamento no navegador, com o prefixo "mesa:" */
export const store = {
  get(k, d){ try{ const v = localStorage.getItem('mesa:'+k); return v == null ? d : JSON.parse(v); }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem('mesa:'+k, JSON.stringify(v)); }catch(e){} }
};
