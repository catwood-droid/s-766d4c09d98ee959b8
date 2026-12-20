'use strict';
// Original vector plates. Coordinates are instructional, never estimates of a person's size.
const BodyArt=(()=>{
const path=(d,fill='#cfddf6',stroke='#405a88',w=1.6)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>';
const detail=d=>path(d,'none','#839ecb',1.35);
const mirror=s=>'<g transform="translate(320 0) scale(-1 1)">'+s+'</g>';
const pair=s=>s+mirror(s);
const dot=(x,y,r=4)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" stroke="#fff" stroke-width="2" fill="#2446db"/>';
function dim(x,y,a,b,off=0){
 const l=Math.hypot(a-x,b-y),nx=-(b-y)/l,ny=(a-x)/l;
 return dot(x,y)+dot(a,b)+'<g transform="translate('+x+' '+y+') rotate('+(180/Math.PI*Math.atan2(b-y,a-x))+')">'+
 (off?path('M0 0V'+off+'M'+l+' 0V'+off,'none','#7088ca',1):'')+
 '<g transform="translate(0 '+off+')">'+path('M0 0H'+l,'none','#173fea',2.5)+path('M0 0l8 -4v8zM'+l+' 0l-8 -4v8z','#173fea','none')+'</g></g>'
}
function tape(x,y,rx,ry=6,angle=0){
 let d='M-'+rx+' 0a'+rx+' '+ry+' 0 0 0 '+2*rx+' 0';
 return '<g transform="translate('+x+' '+y+') rotate('+angle+')"><ellipse rx="'+rx+'" ry="'+ry+'" fill="none" stroke="#1d44ee" stroke-dasharray="3 2" stroke-width="1.5"/>'+
 path(d,'none','#183ad8',7)+'<path d="'+d+'" fill="none" stroke="white" stroke-width="3" stroke-dasharray="1 6"/>'+dot(rx,0)+'</g>'
}
function figure(back=false,wide=false){
 const arms=wide?path('M124 60Q75 65 44 62L19 62Q11 65 7 61L28 55Q55 54 84 49L123 46Z')+detail('M111 54L78 55L40 60'):
 path('M128 47Q105 45 105 70L101 99Q96 115 93 142L88 158Q91 170 95 169L103 153L105 142Q115 120 116 103L128 72')+detail('M114 63Q106 79 109 92M105 101L111 102M105 110L98 138M93 146L99 148');
 return pair(arms)+pair(path('M129 151C122 167 128 199 135 217Q130 238 140 267L140 279L132 290Q136 295 153 290L154 269Q157 244 153 219Q160 187 160 170L154 150Z')+detail('M133 166Q135 197 145 206M140 215Q145 221 150 214M139 225Q141 249 148 266'))+
 path('M149 30L148 41L124 47Q109 56 121 77L132 114L127 147Q122 157 134 164L154 171H166L186 164Q198 157 193 147L188 114L199 77Q211 56 196 47L172 41L171 30Z')+
 pair(detail(back?'M159 50Q136 61 122 56M133 65Q149 67 156 87L159 128M127 79L151 113M130 149Q145 137 159 153V169M134 165Q145 171 156 166':'M127 58Q142 52 157 59L158 77Q147 86 127 77M132 86L146 95L145 127M147 88H157M146 101H157M147 113H156M133 136L155 153'))+
 path('M144 21Q142 5 160 5Q177 5 176 21L173 32Q167 42 160 41Q153 41 147 32Z')+
 (back?detail('M147 29Q160 24 173 29M160 42V136'):detail('M149 20h6M165 20h6M160 23l-2 6h4M156 34h8M159 85V121M158 126h3'))
}
const profile=seated=>path('M152 7Q129 10 138 35L141 47Q120 63 133 91L136 125Q119 145 131 163Q145 177 170 162L177 143L169 111Q186 87 173 60L161 47V39H172L174 29L180 27L173 16Q171 6 152 7Z')+
 detail('M147 55Q166 61 159 86L153 115L159 143M146 76L143 110L151 146M138 140Q146 134 159 143M163 19H168')+
 (seated?path('M138 143L211 148Q228 149 225 170L222 246L246 257V264H203L198 178L145 176Q124 172 132 155')+
 path('M94 177H189M106 177V266M177 177V266','none','#94a6c6',4):path('M132 150Q124 178 143 217Q138 237 146 275L141 291H191Q192 286 166 275L163 222Q177 187 170 150')+detail('M144 160L157 208M148 216L161 216M149 226L156 267'));
const elbow=flex=>'<g '+(flex?'transform="translate(38 252) rotate(-90)"':'')+'>'+
 path('M61 22Q94 9 114 42Q120 67 111 95Q108 119 128 120Q149 114 170 124L224 134L239 122L258 123Q282 123 278 146Q273 165 246 162L222 155Q158 171 128 164Q95 171 79 159Q66 145 72 118L62 82Q39 46 61 22Z')+
 detail('M69 32Q110 37 103 66M86 54Q77 93 96 123M77 134Q81 151 97 148M115 131Q149 128 179 137L215 142M119 149Q151 158 208 148M225 135L224 153M238 138Q253 146 262 135')+'</g>';
const arm=path('M28 96Q39 68 78 84Q116 91 142 96Q170 87 205 103L249 110L269 104L306 114Q314 120 304 124L272 131L253 129L200 139Q162 148 134 130Q92 143 54 137L31 151')+detail('M39 107Q63 82 89 106Q124 117 138 108M147 103Q174 115 198 115L242 119M146 125Q171 134 211 128M250 114V127M275 116L300 119');
const hand=path('M115 259L120 205Q91 186 82 155L62 122Q64 108 78 116L113 143L107 54Q113 30 125 51L139 112L141 25Q151 7 160 26L164 107L177 37Q189 22 196 43L190 119L211 77Q224 66 229 87L205 166Q198 190 183 203L183 259Z')+detail('M118 151Q147 152 156 188M132 131Q177 120 196 142M120 206Q151 212 182 205M115 78L128 76M145 59H157M177 68H189M204 106L216 111M135 174Q166 153 182 164');
const foot=path('M83 40H147L145 98Q146 129 189 151L245 169L282 176Q302 193 277 196L214 198Q141 185 104 198Q49 207 55 173Q56 158 72 131L83 40Z')+detail('M89 54L97 121Q107 133 127 124M77 158Q103 174 138 172Q184 188 228 180M256 180H276M40 201H301')+dot(110,135);
const art={
 height:()=>figure()+dim(160,5,160,292,82)+detail('M80 5H234M80 292H234'),
 weight:()=>'<rect x="60" y="23" width="200" height="210" rx="24" fill="#bac9ed" stroke="#536994"/><rect x="131" y="38" width="58" height="23" rx="6" fill="#24385e"/>'+pair(path('M97 178Q88 110 99 86Q109 69 126 84Q145 110 130 153L131 183Q111 217 97 178Z','#eef4ff')+detail('M102 102H130M104 164L123 163')+dot(113,136)),
 span:()=>figure(false,true)+dim(7,61,313,61,-22),
 upper:()=>elbow(false)+dim(81,36,93,144,48),
 fore:()=>elbow(false)+dim(93,144,223,138,50),
 elbow:()=>elbow(false)+dot(257,143,10)+dim(93,144,257,143,48),
 reach:()=>arm+dim(45,100,307,119,-53),
 grip:()=>arm+dot(271,118,9)+dim(45,100,271,118,-53),
 hand:()=>hand+dim(151,208,151,17,103),
 palm:()=>hand+dim(112,130,211,130,-4),
 breadth:()=>figure(true)+dim(122,52,198,52,14),
 torso:()=>profile(false)+dim(150,148,147,61,-52),
 seated:()=>profile(true)+dim(152,177,152,7,90),
 thigh:()=>profile(false)+dim(150,148,154,215,-54),
 shin:()=>profile(true)+dim(212,162,211,245,-46),
 leg:()=>profile(false)+dim(150,148,150,292,51),
 inseam:()=>figure()+path('M134 171H193','none','#d78b28',5)+dim(160,171,160,292,-62),
 foot:()=>foot+dim(55,185,291,185,45),
 ankleArm:()=>foot+detail('M110 135V196')+dim(110,196,228,196,34),
 neck:()=>figure()+tape(160,39,14,3),
 shoulders:()=>figure(true)+tape(160,61,55,6),
 chest:()=>figure()+tape(160,73,38),
 expanded:()=>figure()+tape(160,73,40)+dim(200,86,222,86)+dim(120,86,98,86),
 relaxed:()=>figure()+tape(211,81,11,3,-10),
 flexed:()=>'<g transform="translate(8 275) rotate(-90)">'+elbow(false)+tape(92,82,26,6)+'</g>',
 foreG:()=>arm+tape(172,119,26,6,90),
 wrist:()=>hand+tape(151,214,34),
 waist:()=>figure()+detail('M184 98H216M186 132H216M211 98V132')+tape(160,114,31,4),
 navel:()=>figure()+tape(160,126,32,4)+dot(160,127),
 hips:()=>profile(false)+tape(152,150,27),
 upperG:()=>figure(true)+tape(142,175,16,4),
 midG:()=>figure()+tape(177,193,14,4),
 calf:()=>figure(true)+tape(144,235,12,4),
 ankle:()=>foot+tape(111,112,36,7)
};
function plate(d,side){
 const id=d.id,armView=['upper','fore','elbow','reach','grip','foreG'].includes(id),footView=['foot','ankle','ankleArm'].includes(id);
 const vb=armView?'0 0 320 214':footView?'0 22 320 230':['neck','chest','expanded','shoulders','breadth','relaxed','waist','navel'].includes(id)?'64 0 192 161':['upperG','midG','calf'].includes(id)?'77 134 166 160':id==='flexed'?'0 -10 230 290':id==='weight'?'30 0 260 260':'10 0 300 300';
 const drawing=art[id]();
 return '<div class="bpPlate"><svg role="img" aria-label="'+esc(d.name+' · '+d.start+' to '+d.end)+'" viewBox="'+vb+'">'+(side==='Right'&&d.both?'<g transform="translate('+(id==='flexed'?230:320)+' 0) scale(-1 1)">'+drawing+'</g>':drawing)+'</svg><div>'+esc((d.both?side+' · ':'')+(d.kind==='loop'?'Wrap the tape':id==='weight'?'Stand centered':'Straight distance'))+'</div></div>'
}
const maps={
 Front:[figure(),[['neck',160,38],['chest',160,73],['waist',160,114],['relaxed',211,83],['wrist',222,145],['midG',177,193],['calf',145,235],['foot',179,286]]],
 Back:[figure(true),[['shoulders',126,56],['breadth',191,51],['torso',158,92],['hips',159,152],['upperG',141,176],['calf',176,235],['ankle',145,270]]],
 Side:[profile(false),[['height',151,8],['upper',146,65],['navel',173,126],['leg',150,151],['thigh',160,185],['shin',153,221],['ankleArm',156,275]]],
 Arm:[elbow(false),[['upper',80,39],['flexed',91,81],['elbow',95,144],['foreG',144,136],['fore',191,140],['grip',257,143]]],
 Leg:[profile(true),[['torso',145,64],['thigh',148,151],['midG',181,153],['shin',211,168],['calf',211,202],['ankle',211,237],['foot',232,256]]],
 Hand:[hand,[['hand',150,27],['palm',192,130],['wrist',152,211]]],
 Foot:[foot,[['ankle',116,100],['ankleArm',111,146],['foot',268,187]]]
};
function map(view,visible){
 const [drawing,anchors]=maps[view],pins=anchors.filter(([k])=>visible.some(d=>d.id===k));
 return '<div class="bpMap"><svg viewBox="0 0 320 '+(view==='Arm'?210:view==='Foot'?240:300)+'" aria-label="Select a location">'+drawing+pins.map(([k,x,y],i)=>'<g data-do="bpGuide:'+k+'" tabindex="0" role="button" aria-label="'+esc(BodyData.fields[k].name)+'" style="cursor:pointer"><circle cx="'+x+'" cy="'+y+'" r="15" fill="#3549fa" opacity=".12"/>'+dot(x,y,10)+'<text x="'+x+'" y="'+(y+3.5)+'" font-size="10" font-weight="bold" text-anchor="middle" fill="white">'+(i+1)+'</text></g>').join('')+'</svg><div>'+pins.map(([k],i)=>act('bpGuide:'+k,(i+1)+' · '+BodyData.fields[k].name,'link')).join('')+'</div></div>'
}
return {plate,map,views:Object.keys(maps)}
})();
