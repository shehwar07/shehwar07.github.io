/* A Whimsical Journey — persistent map, story navigation and map-anchored photo popups. */
const $ = (s) => document.querySelector(s);
const cityData = {
  Islamabad:{coords:[33.6844,73.0479],intro:'Islamabad was home: quiet roads, green hills and familiar corners. Still, the traveller often wondered what waited beyond them.',places:[
    {name:'Faisal Mosque',coords:[33.7295,73.0372],wiki:'Faisal_Mosque',category:'A FAMILIAR LANDMARK',text:'Against the Margalla Hills, the mosque looked serene. the traveller had seen it countless times, yet it never looked quite the same.'},
    {name:'Pakistan Monument',coords:[33.6938,73.0689],wiki:'Pakistan_Monument',category:'A SYMBOL OF UNITY',text:'The stone petals rose above the city. the traveller thought of all the places connected by the roads of Pakistan.'},
    {name:'Daman-e-Koh',coords:[33.7431,73.0551],wiki:'Daman-e-Koh',category:'A VIEW OVER THE CITY',text:'Islamabad shimmered below. Every journey away, the traveller realised, could also become a journey back.'}]},
  Lahore:{coords:[31.5204,74.3587],intro:'Lahore welcomed their with old stories, lively streets and familiar warmth. the traveller had visited before, but the city always kept a secret or two.',places:[
    {name:'Badshahi Mosque',coords:[31.5881,74.3107],wiki:'Badshahi_Mosque',category:'HISTORY & HERITAGE',text:'The red sandstone glowed in the afternoon light. the traveller paused, imagining all the stories held by its courtyard.'},
    {name:'Lahore Fort',coords:[31.5880,74.3150],wiki:'Lahore_Fort',category:'A WALK THROUGH HISTORY',text:'Every arch seemed to frame another century. the traveller followed the patterns in the stone.'},
    {name:'Minar-e-Pakistan',coords:[31.5925,74.3095],wiki:'Minar-e-Pakistan',category:'A LANDMARK TO REMEMBER',text:'The monument rose above the lawns. A place, the traveller thought, could hold a whole country’s memory.'},
    {name:'Wazir Khan Mosque',coords:[31.5826,74.3268],wiki:'Wazir_Khan_Mosque',category:'COLOUR & CRAFT',text:'Intricate tilework covered the walls. the traveller discovered that getting lost could mean finding something beautiful.'},
    {name:'Shalimar Gardens',coords:[31.5892,74.3708],wiki:'Shalimar_Gardens',category:'A QUIETER DETOUR',text:'Water and garden paths offered a pause from the city’s lively rhythm.'}]},
  Peshawar:{coords:[34.0151,71.5249],intro:'Peshawar unfolded in warm welcomes, bustling lanes and layers of history. The city was already telling its own tale.',places:[
    {name:'Qissa Khwani Bazaar',coords:[34.0009,71.5711],wiki:'Qissa_Khwani_Bazaar',category:'THE STORYTELLERS’ BAZAAR',text:'The bazaar hummed with conversations. Perhaps every shop had a story waiting to be heard.'},
    {name:'Mahabat Khan Mosque',coords:[34.0007,71.5761],wiki:'Mahabat_Khan_Mosque',category:'HISTORY & ARCHITECTURE',text:'Its graceful courtyard offered a moment of calm.'},
    {name:'Bala Hisar Fort',coords:[34.0061,71.5613],wiki:'Bala_Hisar_Fort',category:'A VIEW INTO THE PAST',text:'The fort stood watch over the city. Streets below looked like threads in a woven story.'},
    {name:'Peshawar Museum',coords:[34.0085,71.5704],wiki:'Peshawar_Museum',category:'OBJECTS WITH STORIES',text:'Artefacts carried memories across centuries. Travel made history feel unexpectedly near.'}]},
  Murree:{coords:[33.9073,73.3943],intro:'The air cooled as the traveller reached Murree. Pine-covered hills rose around the road, and clouds drifted by.',places:[
    {name:'Mall Road',coords:[33.9075,73.3943],wiki:'Murree',category:'A LIVELY LITTLE WALK',text:'Lights, movement and voices filled the street. the traveller wandered without a plan.'},
    {name:'Kashmir Point',coords:[33.9145,73.3970],wiki:'Kashmir_Point',category:'A VIEW ABOVE THE TREES',text:'The hills stretched into the distance. the traveller could have stayed until the clouds changed their minds.'},
    {name:'Pindi Point',coords:[33.9008,73.3979],wiki:'Pindi_Point',category:'THE SCENIC ROUTE',text:'The valley opened below their as the light began to change.'},
    {name:'Patriata',coords:[33.8500,73.4530],wiki:'Patriata',category:'A HILLSIDE ADVENTURE',text:'Green slopes rolled on forever. the traveller loved not knowing what came next.'}]},
  Abbottabad:{coords:[34.1688,73.2215],intro:'Abbottabad greeted their with green hills, a gentler pace and roads that invited unhurried wandering.',places:[
    {name:'Ilyasi Mosque',coords:[34.1575,73.2198],wiki:'Ilyasi_Mosque',category:'A PEACEFUL LANDMARK',text:'Set among the hills, the mosque offered a peaceful pause.'},
    {name:'Thandiani',coords:[34.2956,73.3522],wiki:'Thandiani',category:'A COOL MOUNTAIN ESCAPE',text:'The mountain air was crisp. The best destinations, the traveller thought, make you look up.'},
    {name:'Shimla Hill',coords:[34.1604,73.2318],wiki:'Abbottabad',category:'A GREEN VIEWPOINT',text:'From the hillside, the city spread out below their.'},
    {name:'Harnoi',coords:[34.2070,73.2670],wiki:'Harnoi',category:'A LITTLE NATURE DETOUR',text:'The sound of flowing water made the traveller slow down. A tiny shimmer caught their eye.'}]},
  Gujranwala:{coords:[32.1617,74.1883],intro:'Gujranwala welcomed the traveller with lively streets, local flavours and stories rooted in the heart of Punjab.',places:[
    {name:'Ghanta Ghar',coords:[32.1608,74.1850],wiki:'Gujranwala',category:'THE CITY CENTRE',text:'The clock tower stood among busy streets, where the city moved to its own rhythm.'},
    {name:'Sheranwala Bagh',coords:[32.1572,74.1874],wiki:'Gujranwala',category:'A GREEN PAUSE',text:'Under the trees, the noise of the city softened into a pleasant pause.'},
    {name:'Jinnah Stadium',coords:[32.1550,74.1900],wiki:'Jinnah_Stadium_(Gujranwala)',category:'A LOCAL LANDMARK',text:'The open grounds carried the energy of a city that loves its sports and celebrations.'}]}
};

let map, cityMarkers={}, placeMarkers={}, avatarMarker, trailLayer, landmarkLayer;
let traveller='Traveller', currentCity='Islamabad', visitedCities=new Set(['Islamabad']), visitedPlaces=new Set(), activeMove=0, fairyIntroduced=false;
const avatarIcon=L.divIcon({className:'',html:'<div class="map-avatar">🧭<span>✦</span></div>',iconSize:[38,38],iconAnchor:[19,19]});
const pinIcon=(kind='normal')=>L.divIcon({className:'',html:`<div class="map-pin ${kind}"><span></span></div>`,iconSize:[22,28],iconAnchor:[11,25]});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function initMap(){
 map=L.map('map',{scrollWheelZoom:false}).setView([33.0,72.8],6);
 L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
 trailLayer=L.layerGroup().addTo(map);landmarkLayer=L.layerGroup().addTo(map);
 Object.entries(cityData).forEach(([city,d])=>{const m=L.marker(d.coords,{icon:pinIcon(city==='Islamabad'?'home':'normal')}).addTo(map);m.bindTooltip(city,{direction:'top',offset:[0,-18]});m.on('click',()=>visitCity(city,{fromMap:true}));cityMarkers[city]=m;});
 avatarMarker=L.marker(cityData.Islamabad.coords,{icon:avatarIcon,zIndexOffset:1000}).addTo(map);
 map.fitBounds([[24.5,60.5],[37.5,78.5]],{padding:[12,12]});
}
function safeName(){return esc(traveller)}
function beginStory(name){traveller=name.trim()||'Traveller';$('#welcome').classList.add('hidden');$('#story').classList.remove('hidden');$('#characterLabel').textContent=traveller;$('#locationLabel').textContent='Islamabad, Pakistan';
 $('#narrative').innerHTML=`<p>${safeName()} lived in <a class="story-link" data-city="Islamabad">Islamabad</a>, a city of green hills and familiar roads. One evening, their eyes lingered on <a class="story-link" data-city="Lahore">Lahore</a>. Perhaps it was time to return.</p>`;
 renderCityLinks();map.invalidateSize();map.flyTo(cityData.Islamabad.coords,9,{duration:1.2});$('#story').scrollIntoView({behavior:'smooth'});
}
function renderCityLinks(){const box=$('#cityLinks');box.innerHTML='';['Islamabad','Lahore'].forEach(city=>{const b=document.createElement('button');b.type='button';b.className='city-link'+(visitedCities.has(city)?' visited':'');b.textContent=city;b.dataset.city=city;box.append(b);});}
function addTrail(from,to){const edge=L.polyline([from,to],{color:'#e33f50',weight:4.5,opacity:.96,lineCap:'round',lineJoin:'round',interactive:false});trailLayer.addLayer(edge);}
function animateAvatarTo(coords,label,zoom=10){const token=++activeMove,from=avatarMarker.getLatLng(),to=L.latLng(coords);addTrail(from,to);map.flyToBounds(L.latLngBounds(from,to),{padding:[65,65],duration:1.1});return new Promise(resolve=>{const start=performance.now(),duration=1500;function frame(now){if(token!==activeMove){resolve();return;}const t=Math.min(1,(now-start)/duration),eased=t*t*(3-2*t);avatarMarker.setLatLng([from.lat+(to.lat-from.lat)*eased,from.lng+(to.lng-from.lng)*eased]);if(t<1)requestAnimationFrame(frame);else{avatarMarker.setLatLng(to);if(label)$('#locationLabel').textContent=label;map.flyTo(to,zoom,{duration:.6});resolve();}}requestAnimationFrame(frame);});}
function moveAvatar(city){currentCity=city;return animateAvatarTo(cityData[city].coords,city+', Pakistan',9);}
function visitCity(city,opts={}){if(!cityData[city])return;const previous=currentCity,atCity=avatarMarker.getLatLng().distanceTo(L.latLng(cityData[city].coords))<1000;if(city!==previous||!atCity){moveAvatar(city);}else map.flyTo(cityData[city].coords,9,{duration:.8});currentCity=city;visitedCities.add(city);updateCityPins();renderCityLinks();showCity(city,opts);}
function updateCityPins(){Object.entries(cityMarkers).forEach(([city,m])=>m.setIcon(pinIcon(city==='Islamabad'?'home':visitedCities.has(city)?'visited':'normal')));}
function showCity(city,opts={}){const d=cityData[city];$('#chapterTag').textContent=`✦ ${city.toUpperCase()} · A NEW PAGE`;$('#chapterTitle').innerHTML=`${city} is calling, <em>and the traveller is listening.</em>`;$('#locationLabel').textContent=city+', Pakistan';$('#exploreTitle').innerHTML=`Hello, ${esc(city)} <span>♡</span>`;
 $('#narrative').innerHTML=`<p>${safeName()} ${d.intro} The traveller could explore a landmark, return to <a class="story-link" data-city="Islamabad">Islamabad</a>, or revisit <a class="story-link" data-city="Lahore">Lahore</a>.</p>`;
 $('#storyActions').innerHTML=`<button class="primary-btn" id="showPlaces" type="button">Explore ${esc(city)} <span>↓</span></button>`;$('#showPlaces').addEventListener('click',()=>$('#exploreSection').scrollIntoView({behavior:'smooth'}));
 $('#exploreSection').classList.remove('hidden');$('#endingNote').classList.remove('hidden');renderPlaces(city);
 if(visitedCities.has('Lahore') && !fairyIntroduced){fairyIntroduced=true;openFairy();}
 if(opts.fromMap)$('#narrative').insertAdjacentHTML('beforeend',`<p>the traveller smiled at the familiar view. <a class="story-link" data-city="Islamabad">Home was never far away.</a></p>`);
}
function renderPlaces(city){const grid=$('#placeGrid');grid.innerHTML='';cityData[city].places.forEach((p,i)=>{const b=document.createElement('button');b.type='button';b.className='place-card place-link-card';b.innerHTML=`<div class="place-card-copy"><small>${p.category}</small><h3>${esc(p.name)}</h3><p>Open on the map <span class="story-link">↗</span></p></div>`;b.addEventListener('click',()=>openPlace(city,i));grid.append(b);});
 // Keep landmark pins from every visited city on the map, not only the current city.
 Object.keys(cityData).filter(c=>visitedCities.has(c)).forEach(c=>cityData[c].places.forEach((p,i)=>{const key=c+'|'+i;if(placeMarkers[key])return;const marker=L.marker(p.coords,{icon:pinIcon('landmark')}).addTo(landmarkLayer);marker.bindTooltip(p.name,{direction:'top',offset:[0,-16]});marker.on('click',()=>openPlace(c,i));placeMarkers[key]=marker;}));
}
const fallbackImage='data:image/svg+xml;charset=UTF-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="380"><defs><linearGradient id="g"><stop stop-color="#dcecff"/><stop offset="1" stop-color="#ffe5ef"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><text x="50%" y="50%" text-anchor="middle" fill="#738096" font-family="sans-serif" font-size="24">A little view is on its way ✦</text></svg>');
const photoCache={};async function getPhoto(wiki){if(photoCache[wiki])return photoCache[wiki];photoCache[wiki]=fallbackImage;try{const r=await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(wiki)}`);if(!r.ok)throw Error();const j=await r.json();if(j.thumbnail?.source)photoCache[wiki]=j.thumbnail.source;}catch(e){}return photoCache[wiki];}
async function openPlace(city,index){const p=cityData[city]?.places[index];if(!p)return;visitedPlaces.add(city+'|'+index);if(!visitedCities.has(city))visitedCities.add(city);renderCityLinks();updateCityPins();
 const marker=placeMarkers[city+'|'+index];const travel=animateAvatarTo(p.coords,city+' · '+p.name,12);
 const [img]=await Promise.all([getPhoto(p.wiki),travel]);const content=`<div class="map-story-popup"><img src="${img}" alt="${esc(p.name)}"/><small>${esc(p.category)}</small><h3>${esc(p.name)}</h3><p>${esc(p.text)}</p><div class="popup-nav"><button type="button" data-city="${city}">Back to ${city}</button><button type="button" data-city="Islamabad">Return home</button></div></div>`;
 if(marker){marker.bindPopup(content,{maxWidth:260,minWidth:220,autoPan:true}).openPopup();}else{const m=L.marker(p.coords,{icon:pinIcon('landmark')}).addTo(landmarkLayer);placeMarkers[city+'|'+index]=m;m.bindPopup(content,{maxWidth:260,minWidth:220}).openPopup();}
}
function openFairy(){const modal=$('#fairyModal');modal.classList.remove('hidden');document.body.classList.add('modal-open');setTimeout(()=>$('#destinationInput').focus(),180);}
function closeFairy(){ $('#fairyModal').classList.add('hidden');document.body.classList.remove('modal-open'); }
function chooseDestination(){const raw=$('#destinationInput').value.trim().toLowerCase();const allowed=['Gujranwala','Murree','Abbottabad','Peshawar'];const city=allowed.find(c=>c.toLowerCase()===raw);if(!city){$('#choiceError').textContent='Choose Gujranwala, Murree, Abbottabad or Peshawar.';return;}$('#choiceError').textContent='';closeFairy();visitCity(city);$('#narrative').innerHTML=`<p>That night, ${safeName()} drifted to sleep. A fairy appeared and traced a glowing path to ${esc(city)}. “You can always find your way <a class="story-link" data-city="Islamabad">home to Islamabad</a> or revisit <a class="story-link" data-city="Lahore">Lahore</a>,” the fairy whispered.</p>`;}
$('#chooseDestination').addEventListener('click',chooseDestination);$('#destinationInput').addEventListener('keydown',e=>{if(e.key==='Enter')chooseDestination();});
$('#nameForm').addEventListener('submit',e=>{e.preventDefault();beginStory($('#travellerName').value);});
$('#startJourney').addEventListener('click',()=>{visitCity('Lahore');$('#narrative').innerHTML=`<p>${safeName()} set off from <a class="story-link" data-city="Islamabad">Islamabad</a> towards <a class="story-link" data-city="Lahore">Lahore</a>. The road felt familiar, but the traveller was ready for new memories.</p>`;});

$('#returnHome').addEventListener('click',()=>visitCity('Islamabad'));$('#backToMap').addEventListener('click',()=>{map.fitBounds([[24.5,60.5],[37.5,78.5]],{padding:[12,12]});$('#map').scrollIntoView({behavior:'smooth',block:'center'});});
// Story text links and popup links use one delegated navigation handler.
document.addEventListener('click',e=>{const link=e.target.closest('[data-city]');if(link){const city=link.dataset.city;if(cityData[city])visitCity(city);}});
initMap();
