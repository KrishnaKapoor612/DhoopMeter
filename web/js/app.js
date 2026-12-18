const $=id=>document.getElementById(id);let fabric="daily",scenario="sunny",hi=false,data,seq=0;
const cfg="";
const names={daily:["Daily wear","रोज़ के कपड़े"],sweater:["Sweaters","स्वेटर"],razai:["Heavy razai","भारी रज़ाई"]};
const tr=(a,b)=>hi?b:a;

async function load() {

    const n = ++seq;

    if (window.demoEnabled) {

        data = demoEvaluate(scenario, fabric);

        render();

        $("mode").textContent = "VIRTUAL TERRACE SENSOR";
        $("status").textContent = "";

        return;
    }

    const location = window.selectedLocation || "Patiala";

    $("status").textContent = "Updating regional weather...";

    try {

        const params = new URLSearchParams({
            fabric,
            location
        });

        const response = await fetch(
            "/api/live-weather?" + params
        );

        if (!response.ok) throw Error("Weather unavailable");

        const result = await response.json();

        if (n !== seq) return;

        data = result;

        render();

        $("status").textContent = "";

    } catch (error) {

        if (n !== seq) return;

        data = null;

        $("status").textContent =
            "Regional weather unavailable. Please try again.";

        $("mode").textContent = "WEATHER UNAVAILABLE";
        $("verdict").textContent = "UNKNOWN";
        $("advice").textContent = "Weather data unavailable.";
        $("finish").textContent = "--";
        $("duration").textContent = "";
        $("metrics").replaceChildren();

        document.getElementById("laundryScore")
            ?.replaceChildren();
    }
}

function render(){
    if(!data)return;
    window.renderLaundryScore?.();
let d=data,r=d.reading;document.documentElement.lang=hi?"hi":"en";$("lang").textContent=hi?"English":"हिन्दी";$("hello").textContent=tr("A little sunshine goes a long way.","थोड़ी धूप, बड़ी राहत।");$("sub").textContent=tr("Know when to wash, before you wash.","जानें आज कपड़े धोना सही है या नहीं।");$("mode").textContent=r.source==="simulated"?tr("DEMO · SIMULATED TERRACE","डेमो · नकली सेंसर डेटा"):tr("TERRACE SENSOR · CHECK READING TIME","छत का सेंसर · समय देखें");$("hero").className="hero "+d.verdict;$("verdict").textContent=d.verdict;let name=d.recommended?names[d.recommended][+hi]:"";$("advice").textContent=d.verdict==="GO"?tr("Wash today. "+name+" will fit before sunset.","आज "+name+" धो सकते हैं।"):d.verdict==="WAIT"?tr("Wash only "+name+" today.","आज केवल "+name+" धोएँ।"):tr("Skip washing for now.","अभी कपड़े न धोएँ।");$("drylabel").textContent=tr("ESTIMATED DRY-BY","सूखने का अनुमानित समय");$("finish").textContent=d.dry_by?new Date(d.dry_by).toLocaleTimeString(hi?"hi-IN":"en-IN",{hour:"numeric",minute:"2-digit",timeZone:"Asia/Kolkata"}):"—";$("duration").textContent=d.dry_by?`${d.dry_hours[d.recommended].toFixed(1)} h · ±1 h (${tr("illustrative","अनुमान")})`:"";
$("voice").textContent=tr("▶ Listen","▶ सुनें");
$("loadlabel").textContent=tr("What are you washing?","क्या धोना है?");
$("readinglabel").textContent=tr("Virtual terrace readings","आपकी छत का मौसम");
$("simlabel").textContent=tr("Try a winter morning","सर्दी का मौसम आज़माएँ");
$("simtext").textContent="Simulated sensor readings";
$("metrics").replaceChildren(...[[tr("Temperature","तापमान"),r.temperature+" °C"],[tr("Humidity","नमी"),r.humidity+"%"],[tr("Sunlight","धूप"),r.solar_lux.toLocaleString()+" lux"],["PM2.5",r.pm25+" µg/m³"]].map(([k,v])=>{let el=document.createElement("div");el.className="metric";let a=document.createElement("small"),b=document.createElement("strong");a.textContent=k;b.textContent=v;el.append(a,b);return el}));$("warning").hidden=!d.smog_warning;$("warning").textContent=tr("Smog warning: particulate pollution may soil clothes.","धुंध चेतावनी: प्रदूषण से कपड़े गंदे हो सकते हैं।");$("details").textContent=`${d.reason} VPD ${d.vpd_kpa} kPa · Evaporation index ${d.eidx} · ${d.available_hours.toFixed(1)} h daylight.`;document.querySelectorAll("[data-fabric]").forEach(b=>{b.textContent=names[b.dataset.fabric][+hi];b.classList.toggle("active",b.dataset.fabric===fabric)});document.querySelectorAll("[data-scenario]").forEach(b=>b.classList.toggle("active",b.dataset.scenario===scenario));}
document.querySelectorAll("[data-fabric]").forEach(b=>b.onclick=()=>{fabric=b.dataset.fabric;load()});document.querySelectorAll("[data-scenario]").forEach(b=>b.onclick=()=>{scenario=b.dataset.scenario;load()});$("lang").onclick=()=>{hi=!hi;render()};$("voice").onclick=async()=>{let text=$("advice").textContent+(data?.dry_by?". "+$("drylabel").textContent+" "+$("finish").textContent:"");if(false){try{let r=await fetch(cfg+"/api/voice?lang="+(hi?"hi":"en")+"&fabric="+fabric);if(!r.ok)throw Error();let d=await r.json();await new Audio("data:audio/mpeg;base64,"+d.audio).play();return}catch(e){$("status").textContent="Cloud voice unavailable; using browser voice."}}if("speechSynthesis" in window){speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(text);u.lang=hi?"hi-IN":"en-IN";speechSynthesis.speak(u)}else $("status").textContent="Voice not supported in this browser."};load();setInterval(load,60000);
