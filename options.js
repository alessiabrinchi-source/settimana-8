let opzioni = [];

function aggiungiOpzione() {
    const tipo = document.getElementById("tipo").value;
    const strike = parseFloat(document.getElementById("strike").value);
    const quantita = parseFloat(document.getElementById("quantita").value);

    opzioni.push({
        tipo: tipo,
        strike: strike,
        quantita: quantita
    });

    mostraLista();
}

function mostraLista() {
    let testo = "<b>Opzioni inserite:</b><br>";

    for (let i = 0; i < opzioni.length; i++) {
        testo += (i + 1) + ") " +
            nomeTipo(opzioni[i].tipo) +
            " | K = " + opzioni[i].strike +
            " | Quantità = " + opzioni[i].quantita +
            "<br>";
    }

    document.getElementById("lista").innerHTML = testo;
}

function nomeTipo(tipo) {
    if (tipo === "longCall") return "Long Call";
    if (tipo === "shortCall") return "Short Call";
    if (tipo === "longPut") return "Long Put";
    if (tipo === "shortPut") return "Short Put";
}

function payoffSingola(opzione, S) {
    const K = opzione.strike;
    const q = opzione.quantita;

    if (opzione.tipo === "longCall") {
        return q * Math.max(S - K, 0);
    }

    if (opzione.tipo === "shortCall") {
        return q * (-Math.max(S - K, 0));
    }

    if (opzione.tipo === "longPut") {
        return q * Math.max(K - S, 0);
    }

    if (opzione.tipo === "shortPut") {
        return q * (-Math.max(K - S, 0));
    }

    return 0;
}

function payoffTotale(S) {
    let totale = 0;

    for (let opzione of opzioni) {
        totale += payoffSingola(opzione, S);
    }

    return totale;
}

function disegnaPayoff() {
    if (opzioni.length === 0) {
        alert("Aggiungi almeno una opzione.");
        return;
    }

    const canvas = document.getElementById("grafico");
    const ctx = canvas.getContext("2d");

    const cssWidth = canvas.clientWidth;
    const cssHeight = canvas.clientHeight;
    const ratio = window.devicePixelRatio || 1;

    canvas.width = cssWidth * ratio;
    canvas.height = cssHeight * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    const W = cssWidth;
    const H = cssHeight;

    ctx.clearRect(0, 0, W, H);

    const left = 70;
    const right = 30;
    const top = 30;
    const bottom = 55;

    const plotW = W - left - right;
    const plotH = H - top - bottom;

    let minStrike = Math.min(...opzioni.map(o => o.strike));
    let maxStrike = Math.max(...opzioni.map(o => o.strike));

    let minS = Math.max(0, minStrike * 0.5);
    let maxS = maxStrike * 1.5;

    let punti = [];

    for (let i = 0; i <= 300; i++) {
        let S = minS + (i / 300) * (maxS - minS);
        let payoff = payoffTotale(S);
        punti.push({ S: S, payoff: payoff });
    }

    let minY = Math.min(...punti.map(p => p.payoff));
    let maxY = Math.max(...punti.map(p => p.payoff));

    if (minY === maxY) {
        minY -= 1;
        maxY += 1;
    }

    let rangeY = maxY - minY;

    // griglia
    ctx.strokeStyle = "#e8e8e8";
    ctx.lineWidth = 1;

    for (let j = 0; j <= 5; j++) {
        let y = top + plotH - (j / 5) * plotH;
        ctx.beginPath();
        ctx.moveTo(left, y);
        ctx.lineTo(left + plotW, y);
        ctx.stroke();
    }

    // assi
    ctx.strokeStyle = "#333";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(left, top);
    ctx.lineTo(left, top + plotH);
    ctx.lineTo(left + plotW, top + plotH);
    ctx.stroke();

    // asse zero payoff
    if (minY < 0 && maxY > 0) {
        let yZero = top + plotH - ((0 - minY) / rangeY) * plotH;
        ctx.strokeStyle = "#999";
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(left, yZero);
        ctx.lineTo(left + plotW, yZero);
        ctx.stroke();
        ctx.setLineDash([]);
    }

    // curva payoff
    ctx.strokeStyle = "#2A7FFF";
    ctx.lineWidth = 2.5;
    ctx.beginPath();

    for (let i = 0; i < punti.length; i++) {
        let x = left + ((punti[i].S - minS) / (maxS - minS)) * plotW;
        let y = top + plotH - ((punti[i].payoff - minY) / rangeY) * plotH;

        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }

    ctx.stroke();

    // etichette
    ctx.fillStyle = "#333";
    ctx.font = "13px Arial";

    ctx.fillText("Payoff globale", left + 10, 18);
    ctx.fillText("Prezzo sottostante S", left + plotW / 2 - 50, top + plotH + 40);

    for (let j = 0; j <= 5; j++) {
        let value = minY + (j / 5) * rangeY;
        let y = top + plotH - (j / 5) * plotH;
        ctx.fillText(value.toFixed(0), 15, y + 4);
    }

    for (let j = 0; j <= 5; j++) {
        let value = minS + (j / 5) * (maxS - minS);
        let x = left + (j / 5) * plotW;
        ctx.fillText(value.toFixed(0), x - 10, top + plotH + 20);
    }
}

function resetTutto() {
    opzioni = [];
    document.getElementById("lista").innerHTML = "";

    const canvas = document.getElementById("grafico");
    const ctx = canvas.getContext("2d");

    const ratio = window.devicePixelRatio || 1;
    canvas.width = canvas.clientWidth * ratio;
    canvas.height = canvas.clientHeight * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
}