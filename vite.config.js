import {defineConfig} from 'vite';
export default defineConfig({
 base:'./',
 plugins:[{name:'journal-browser-module',enforce:'pre',transform(code,id){
   if(id.endsWith('/utils/journal.js')) return code.replace('module.exports=', 'export default ');
 }}]
});
