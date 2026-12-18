window.demoEnabled = true;

function demoEvaluate(scene, fabric) {
    const presets = {
        sunny: [18,45,60000,55,2],
        foggy: [9,88,4000,85,0.8],
        smoggy: [17,55,48000,220,1.5]
    };

    const base = {
        daily:2,
        sweater:4,
        razai:6.5
    };

    const [t,h,l,p,w] = presets[scene];

    const vpd = 0.6108 *
        Math.exp(17.27*t/(t+237.3)) *
        (1-h/100);

    const eidx =
        0.4*Math.min(l/80000,1) +
        0.4*Math.min(vpd/1.5,1) +
        0.2*Math.min(w/5,1);

    const hours = Object.fromEntries(
        Object.entries(base).map(
            ([k,b]) => [k,b/Math.max(eidx,0.1)]
        )
    );

    const now = new Date("2026-12-18T09:30:00+05:30");
    const sunset = new Date("2026-12-18T17:25:00+05:30");

    const available =
        (sunset-now)/3600000-0.75;

    let verdict="SKIP";
    let reason="No load fits before sunset.";
    let chosen=null;

    if(h>80) {
        reason="Humidity is too high.";
    } else if(p>=200) {
        reason="Severe smog.";
    } else if(eidx<0.15) {
        reason="Too little drying potential.";
    } else if(hours[fabric]<=available) {
        verdict="GO";
        chosen=fabric;
        reason="Good drying conditions.";
    } else {
        const lighter=Object.keys(base).filter(
            k=>base[k]<base[fabric] &&
            hours[k]<=available
        );

        if(lighter.length) {
            chosen=lighter.at(-1);
            verdict="WAIT";
            reason="Choose a lighter load.";
        }
    }

    return {
        verdict,
        reason,
        fabric,
        recommended:chosen,
        eidx:Number(eidx.toFixed(3)),
        vpd_kpa:Number(vpd.toFixed(3)),
        dry_hours:hours,
        dry_by:chosen
            ?new Date(now.getTime()+
                hours[chosen]*3600000).toISOString()
            :null,
        margin_hours:1,
        smog_warning:p>=100,
        available_hours:available,
        reading:{
            temperature:t,
            humidity:h,
            solar_lux:l,
            pm25:p,
            wind:w,
            timestamp:now.toISOString(),
            source:"simulated"
        }
    };
}

document.addEventListener("DOMContentLoaded",()=>{
    const toggle=document.getElementById("demoToggle");

    toggle.onclick=()=>{
        window.demoEnabled=!window.demoEnabled;

        toggle.textContent=window.demoEnabled
            ?"Demo ON":"Demo OFF";

        toggle.setAttribute(
            "aria-pressed",
            String(window.demoEnabled)
        );

        document.getElementById("simulationPanel").hidden=
            !window.demoEnabled;

        document.getElementById("forecastPanel").hidden=
            window.demoEnabled;

        scenario="sunny";
        load();
    };

    document.getElementById("lang")
        .addEventListener("click",()=>{
            if(window.demoEnabled) {
                document.getElementById("mode").textContent=
                    tr("INTERACTIVE DEMO","डेमो मोड");
            }
        });
});

document.addEventListener("DOMContentLoaded", () => {

    document.getElementById("simulationPanel").hidden = false;
    document.getElementById("forecastPanel").hidden = false;

    document.getElementById("mode").textContent =
        "VIRTUAL TERRACE SENSOR";

});



window.demoEnabled = true;

document.addEventListener("DOMContentLoaded", () => {
    window.demoEnabled = true;

    document.getElementById("demoToggle")?.remove();

    document.getElementById("simulationPanel")
        .classList.remove("live-weather-hidden");

    document.getElementById("simulationPanel").hidden = false;
    document.getElementById("forecastPanel").hidden = false;

    load();
});
