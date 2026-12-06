const str = "Early Chronicle: Gathered spirit energy, refined cultivation foundations, and explored the wide mortal world.";

let inner = str;
while (inner.includes('Early Chronicle:')) {
    let before = inner;
    inner = inner.replace(/Early Chronicle: Rose through training and achieved notable landmarks \(/g, '');
    inner = inner.replace(/\)\./g, '');
    
    if (before === inner) {
       console.log("INFINITE LOOP! inner stayed same:", inner);
       break;
    }
}
