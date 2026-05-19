import { useState, useEffect } from "react";
import "./App.css";

function App() {

const [players,setPlayers]=useState(
JSON.parse(localStorage.getItem("players")) || []
);

const [enemies,setEnemies]=useState(
JSON.parse(localStorage.getItem("enemies")) || []
);

const [uiState,setUiState]=useState({});
const [logs,setLogs]=useState([]);
const [initiative,setInitiative]=useState([]);

const [currentTurn,setCurrentTurn]=useState(0);

const [round,setRound]=useState(1);
const [darkMode,setDarkMode]=
useState(false);
const [attacker,setAttacker]=
useState(null);

const [newCharacter,setNewCharacter]=useState({
name:"",
maxHp:20,
hp:20,
armor:0,
baseDamage:"1d3",
damageBonus:"1d4",
extraDamage:0,
status:"通常",
side:"player"
});

useEffect(()=>{
localStorage.setItem(
"players",
JSON.stringify(players)
);

localStorage.setItem(
"enemies",
JSON.stringify(enemies)
);

},[players,enemies]);

// ダイス式
const rollDice=(formula)=>{

if(!formula) return 0;

formula=formula.replace(/\s/g,"");

const parts=formula.match(/[+-]?[^+-]+/g);

let total=0;

parts.forEach(part=>{

let sign=1;

if(part.startsWith("-")){
sign=-1;
part=part.substring(1);
}

if(part.startsWith("+")){
part=part.substring(1);
}

const diceMatch=
part.match(/(\d+)d(\d+)/);

if(diceMatch){

const count=parseInt(diceMatch[1]);
const sides=parseInt(diceMatch[2]);

for(let i=0;i<count;i++){
total+=
(Math.floor(
Math.random()*sides
)+1)*sign;
}

}else{

total+=
(parseInt(part)||0)
*sign;

}

});

return total;
};

// キャラ追加
const addCharacter=()=>{

const char={
...newCharacter,
id:Date.now()
};

if(char.side==="player"){
setPlayers([...players,char]);
}else{
setEnemies([...enemies,char]);
}

};

// HPバー
const HPBar = ({ hp, maxHp }) => (

<div className="hp-container">

<div
className="hp-bar"
style={{
width: `${Math.max(
0,
(hp/maxHp)*100
)}%`,

background:
hp/maxHp > .5
? "#34a853"
: hp/maxHp > .25
? "#fbbc05"
: "#ea4335"
}}
>

</div>

</div>

);

// 攻撃
const attack=(attacker,target)=>{

const base=
rollDice(
attacker.baseDamage
);

const bonus=
rollDice(
attacker.damageBonus
)
+
(Number(attacker.extraDamage)||0);

const totalDamage=
base+bonus;

const finalDamage=
Math.max(
0,
totalDamage-target.armor
);

const newHp=
Math.max(
0,
target.hp-finalDamage
);

const updatedTarget={

...target,

hp:newHp

};

if(target.side==="player"){

setPlayers(

players.map(
p=>
p.id===target.id
?
updatedTarget
:
p
)

);

}else{

setEnemies(

enemies.map(
e=>
e.id===target.id
?
updatedTarget
:
e
)

);

}

setLogs(prev=>([

`${attacker.name}
→
${target.name}

基礎:${base}
DB:${bonus}
追加:+${attacker.extraDamage}

ダメージ:${finalDamage}

HP:
${target.hp}
→
${newHp}`,

...prev

]));

};

const setUI=(id,key,value)=>{

setUiState(prev=>({

...prev,

[id]:{

...prev[id],

[key]:value

}

}));

};
const Card=({
character,
targets,
targetType
})=>{

const showDetails=uiState[character.id]?.showDetails || false;
const collapsed=uiState[character.id]?.collapsed || false;
const updateCharacter=(field,value)=>{

const updated={

...character,

[field]:

field==="hp"||
field==="maxHp"||
field==="armor"

?Number(value)

:value

};

if(
players.some(
p=>p.id===character.id
)
){

setPlayers(

players.map(
p=>
p.id===character.id
?updated
:p
)

);

}else{

setEnemies(

enemies.map(
e=>
e.id===character.id
?updated
:e
)

);

}

};

return(

<div
className="character-card"
onClick={()=>{

if(
attacker &&
attacker!==character.id
){

const all=[
...players,
...enemies
];

const attackerCharacter=
all.find(
c=>c.id===attacker
);

if(attackerCharacter){

attack(
attackerCharacter,
character
);

}

setAttacker(
null
);

}

}}
style={{

padding:
collapsed
?
"6px"
:
"16px",

minHeight:
collapsed
?
"70px"
:
"auto",

border:

attacker===character.id

?

"3px solid #1a73e8"

:

attacker
?

(

[...players,...enemies]
.find(
c=>c.id===attacker
)
?.side

===

character.side

?

"3px solid #1a73e8"

:

"3px solid #ea4335"

)

:

"none",

boxShadow:

attacker

?

(

[...players,...enemies]
.find(
c=>c.id===attacker
)
?.side

!==

character.side

?

"0 0 12px rgba(234,67,53,.5)"

:

"0 0 12px rgba(26,115,232,.5)"

)

:

undefined,

background:

attacker

?

(

[...players,...enemies]
.find(
c=>c.id===attacker
)
?.side

===

character.side

?

"rgba(26,115,232,.12)"

:

"rgba(234,67,53,.12)"

)

:

undefined

}}
>

<div
style={{
display:"flex",
alignItems:"center",
gap:"10px"
}}
>

<button
onClick={()=>
setCollapsed(
!collapsed
)
}
>

{
collapsed
?
"▶"
:
"▼"
}

</button>

<input
value={character.name}
style={{
fontSize:"20px",
fontWeight:"bold",
width:"150px"
}}
onChange={(e)=>
updateCharacter(
"name",
e.target.value
)
}
/>

<button
className="delete-button"
onClick={()=>{

if(
!confirm(
`${character.name}を削除しますか？`
)
)return;

if(
players.some(
p=>p.id===character.id
)
){

setPlayers(
players.filter(
p=>p.id!==character.id
)
);

}else{

setEnemies(
enemies.filter(
e=>e.id!==character.id
)
);

}

}}
>

削除

</button>

</div>

<HPBar
hp={character.hp}
maxHp={character.maxHp}
/>

{
!collapsed &&

<>

HP:

<input
value={character.hp}
type="number"
style={{width:"50px"}}
onChange={(e)=>
updateCharacter(
"hp",
e.target.value
)
}
/>

/

<input
value={character.maxHp}
type="number"
style={{width:"50px"}}
onChange={(e)=>
updateCharacter(
"maxHp",
e.target.value
)
}
/>

{
character.hp<=0 &&

<div
style={{
color:"red",
fontWeight:"bold"
}}
>

戦闘不能

</div>

}

<div>

<button
onClick={()=>
setUI(
character.id,
"showDetails",
!showDetails
)
}
>

{
showDetails
?
"閉じる"
:
"詳細"
}

</button>

{
showDetails &&

<>

装甲:

<input
value={character.armor}
type="number"
style={{width:"50px"}}
onChange={(e)=>
updateCharacter(
"armor",
e.target.value
)
}
/>

<br/>

基礎:

<input
value={character.baseDamage}
onChange={(e)=>
updateCharacter(
"baseDamage",
e.target.value
)
}
/>

<br/>

DB:

<input
value={character.damageBonus}
onChange={(e)=>
updateCharacter(
"damageBonus",
e.target.value
)
}
/>
<br/>

＋追加ダメージ:

<input
type="number"
value={character.extraDamage}
style={{width:"60px"}}
onChange={(e)=>
updateCharacter(
"extraDamage",
e.target.value
)
}
/>
</>

}

</div>

<button
onClick={()=>{

setAttacker(
character.id
);

}}
>

攻撃

</button>

<button
className="heal-button"
onClick={()=>{

const heal=
Number(
prompt(
"回復量",
5
)
);

updateCharacter(
"hp",

Math.min(
character.maxHp,
character.hp+heal
)

);

}}
>

回復

</button>

</>

}

</div>

);

};

return (

<div className={
darkMode
?
"main-container dark"
:
"main-container"
}>

<h1>
TRPG Battle Manager
</h1>
<button
onClick={()=>
setDarkMode(
!darkMode
)
}
>

{
darkMode
?
"☀ ライト"
:
"🌙 ダーク"
}

</button>
<button
onClick={()=>{

const allCharacters=[
...players,
...enemies
];

const sorted=
[...allCharacters]
.sort(
(a,b)=>
(b.dex||50)
-
(a.dex||50)
);

setInitiative(sorted);

setCurrentTurn(0);

setRound(1);

}}
>

戦闘開始

</button>
<h2>
キャラ追加
</h2>

<input
placeholder="名前"
onChange={e=>
setNewCharacter({
...newCharacter,
name:e.target.value
})
}
/>

<input
placeholder="最大HP"
type="number"
onChange={e=>
setNewCharacter({
...newCharacter,
maxHp:Number(e.target.value),
hp:Number(e.target.value)
})
}
/>

<input
placeholder="装甲"
type="number"
onChange={e=>
setNewCharacter({
...newCharacter,
armor:Number(
e.target.value
)
})
}
/>

<input
placeholder="基礎"
onChange={e=>
setNewCharacter({
...newCharacter,
baseDamage:
e.target.value
})
}
/>

<input
placeholder="DB"
onChange={e=>
setNewCharacter({
...newCharacter,
damageBonus:
e.target.value
})
}
/>

<select
onChange={e=>
setNewCharacter({
...newCharacter,
side:e.target.value
})
}
>

<option value="player">
PL
</option>

<option value="enemy">
敵
</option>

</select>

<button
onClick={addCharacter}
>

追加

</button>

<hr/>
<div
style={{
marginBottom:"20px"
}}
>

<h2>

Round:
{round}

</h2>

<div>

現在:

{
initiative.length>0
?
initiative[currentTurn]?.name
:
"なし"
}

</div>

<button
className="endturn-button"
onClick={()=>{

if(
initiative.length===0
)return;

let next=
currentTurn+1;

if(
next>=initiative.length
){

next=0;

setRound(
prev=>prev+1
);

}

setCurrentTurn(
next
);

}}
>

ターン終了

</button>

</div>

<div className="battle-grid">

<div className="side-panel">

<h2>PL</h2>

{players.map(p=>(
  <Card
    key={p.id}
    character={p}
    targets={enemies}
    targetType="enemy"
  />
))}

</div>

<div className="side-panel">

<h2>敵</h2>

{enemies.map(e=>(
  <Card
    key={e.id}
    character={e}
    targets={players}
    targetType="player"
  />
))}

</div>

</div>

<hr/>

<h2>
戦闘ログ
</h2>

<div className="log-box">

{
logs.map(
(log,i)=>
<div key={i}>
{log}
<hr/>
</div>
)
}

</div>

</div>

);

}

export default App;