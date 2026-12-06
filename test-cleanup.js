const str = "Early Chronicle: Rose through training and achieved notable landmarks (Early Chronicle: Rose through training and achieved notable landmarks (Reached Qi Condensation Stage 2, Reached Qi Condensation Stage 3, Reached Qi Condensation Stage 4)., Reached Qi Condensation Stage 5, Reached Qi Condensation Stage 6, Reached Qi Condensation Stage 7)., Reached Qi Condensation Stage 8).";

let inner = str;
while (inner.includes('Early Chronicle:')) {
    inner = inner.replace(/Early Chronicle: Rose through training and achieved notable landmarks \(/g, '');
    inner = inner.replace(/\)\./g, '');
}
console.log(inner);

let allMilestones = [];
inner.split(',').forEach(part => {
    let cleanPart = part.replace(/^[ ,\.\)]+/, '').replace(/[ ,\.\)]+$/, '');
    if (cleanPart) allMilestones.push(cleanPart);
});
console.log(allMilestones);
