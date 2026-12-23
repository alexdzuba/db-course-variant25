const examples=[
 "SELECT version();",
 "SELECT b.id, c.name, t.title, b.total\nFROM travel.booking b\nJOIN travel.client c ON c.id=b.client_id\nJOIN travel.tour t ON t.id=b.tour_id\nWHERE b.id=101;",
 "SELECT * FROM nf1;  -- задание 1, до ROLLBACK",
 "SELECT * FROM orders\nJOIN members USING (booking_id)\nJOIN people USING (passport);",
 "SELECT table_name FROM information_schema.tables\nWHERE table_schema='travel'\n  AND table_type='BASE TABLE';",
 "FOREIGN KEY (booking_id, tourist_id)\nREFERENCES participant",
 "BEGIN;\nDELETE FROM travel.payment WHERE id=2;\nSELECT paid,status FROM travel.booking WHERE id=101;\nINSERT INTO travel.payment VALUES(2,101,80000);\nSELECT paid,status FROM travel.booking WHERE id=101;\nROLLBACK;",
 "SET ROLE v25_manager;\nTABLE travel.manager_documents;\nRESET ROLE;\nSET ROLE v25_agent;\nTABLE travel.agent_documents;\nRESET ROLE;",
 "TABLE travel.sales;\nTABLE travel.country_sales;",
 "BEGIN;\nUPDATE travel.tour SET current_price=135000 WHERE id=1;\nSELECT * FROM travel.price_periods WHERE tour_id=1;\nSELECT total FROM travel.booking WHERE id=101;\nROLLBACK;",
 "SELECT booking_id, sum(delta) AS paid\nFROM travel.payment_log\nGROUP BY booking_id ORDER BY booking_id;",
 "SELECT b.id, b.status, b.total, count(*) AS tourists\nFROM travel.booking b\nJOIN travel.participant p ON b.id=p.booking_id\nWHERE b.id=101 GROUP BY b.id;"
];
let panel=$('code');
$('sql').onclick=()=>{panel.hidden=!panel.hidden;panel.textContent=examples[pageNo]};
panel.onclick=()=>panel.hidden=true;
addEventListener('keydown',e=>{if(e.code==='KeyS')$('sql').click();if(e.key==='Escape')panel.hidden=true});
const oldShow=show;
show=i=>{
 panel.hidden=true;oldShow(i);
 $('progress').style.width=(pageNo+1)*100/12+'%';
 if(document.body.classList.contains('fallback')){
 let im=$('backup');im.hidden=[2,3,4,8,9].includes(pageNo);if(!im.hidden)im.src='assets/model'+pageNo+'.png';
 $('hint').textContent=''
 }
};
show(pageNo);
$('pay').addEventListener('click',()=>{let m=document.querySelector('canvas');if(m&&paid&&!still)m.animate([{transform:'none'},{transform:'translate(-120px,-145px) scale(.5) rotate(12deg)',opacity:0,offset:.46},{transform:'translate(350px,140px)',opacity:0,offset:.48},{transform:'none',opacity:1}],{duration:1500,easing:'ease-in-out'})});
$('switcher').addEventListener('click',()=>{let m=document.querySelector('canvas');if(m&&!still)m.animate([{transform:'perspective(900px) rotateY(0)'},{transform:'perspective(900px) rotateY(360deg)'}],850)});
let start;
addEventListener('touchstart',e=>{start=e.target.tagName==='CANVAS'?null:e.touches[0].clientX},{passive:true});
addEventListener('touchend',e=>{if(start!=null){let x=start-e.changedTouches[0].clientX;if(Math.abs(x)>60)show(pageNo+Math.sign(x))}});
