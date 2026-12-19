const fs = require('fs')
const {createCanvas,GlobalFonts} = require('@napi-rs/canvas')
const card = require('../../assets/studio/endcard')
GlobalFonts.registerFromPath('Mitr-Medium.ttf','Dialog')
GlobalFonts.registerFromPath('Srisakdi-Bold.ttf','Story')
const canvas=createCanvas(1920,1080), c=canvas.getContext('2d')
for (const [endStyle,u] of [['thriller',.24],['thriller',.6],['drama',.6],['scifi',.6],['adventure',.6],['quiet',.6]]) {
  c.fillStyle='#090c15'
  c.fillRect(0,0,1920,1080)
  card(c,1920,1080,u,{title:['เก้าลมหายใจ','ก่อนปากน้ำแตก'],titleEn:['NINE BREATHS','BEFORE THE ESTUARY BREAKS'],endStyle})
  fs.writeFileSync(process.argv[2]+'/'+endStyle+u+'.png',canvas.toBuffer('image/png'))
}
