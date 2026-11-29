async function testAllRoles() {
  const creds = [
    { email: 'admin@stockpro.sn', pass: 'Admin123!', role: 'ADMIN' },
    { email: 'gestionnaire@stockpro.sn', pass: 'Gest123!', role: 'GESTIONNAIRE' },
    { email: 'vendeur@stockpro.sn', pass: 'Vend123!', role: 'VENDEUR' },
    { email: 'client@stockpro.sn', pass: 'Client123!', role: 'USER' },
  ];

  let vendeurToken = null;

  for (const c of creds) {
    const res = await fetch('http://localhost:3001/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: c.email, password: c.pass }),
    });
    const data = await res.json();
    console.log(`Login ${c.role} (${c.email}):`, res.status, data.user?.role, 'Actif:', data.user?.actif);
    if (c.role === 'VENDEUR') {
      vendeurToken = data.accessToken;
    }
  }

  // Test Vendeur Sale with automatic stock decrement
  if (vendeurToken) {
    const prodRes = await fetch('http://localhost:3001/api/produits', {
      headers: { Authorization: `Bearer ${vendeurToken}` }
    });
    const prods = await prodRes.json();
    const targetProd = (prods.produits || prods.data || prods)[0];
    console.log('Testing sale for product:', targetProd.nom, 'Initial total stock:', targetProd.stocks?.reduce((a, s) => a + s.quantite, 0));

    const saleRes = await fetch('http://localhost:3001/api/mouvements/vente', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${vendeurToken}`,
      },
      body: JSON.stringify({
        produitId: targetProd.id,
        quantite: 2,
        modePaiement: 'WAVE',
        clientNom: 'Moussa Diagne',
        clientTelephone: '+221 77 450 12 34',
      }),
    });
    const saleData = await saleRes.json();
    console.log('Vente result status:', saleRes.status, 'Ticket:', saleData.ticket?.reference, 'Montant:', saleData.ticket?.montantTotal, 'Stock restant:', saleData.ticket?.stockRestant);
  }
}
testAllRoles();
