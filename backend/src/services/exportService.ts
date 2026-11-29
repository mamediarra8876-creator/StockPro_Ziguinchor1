import PDFDocument from 'pdfkit';
import ExcelJS from 'exceljs';

export interface InventaireItem {
  id: string;
  nom: string;
  codeBarres?: string | null;
  famille?: string | null;
  stockTotal: number;
  stockMin: number;
  prixAchat: number | string;
  prixVente: number | string;
  valeurStock: number;
  datePeremption?: string | Date | null;
}

export interface BonCommandeExportData {
  id: string;
  reference: string;
  dateCommande: string | Date;
  dateLivraison?: string | Date | null;
  statut: string;
  montantTotal: number | string;
  notes?: string | null;
  fournisseur: {
    nom: string;
    contact?: string | null;
    telephone?: string | null;
    email?: string | null;
    adresse?: string | null;
  };
  lignes: Array<{
    produitNom: string;
    quantite: number;
    prixUnitaire: number | string;
    sousTotal: number | string;
  }>;
}

export const generateInventairePDF = async (data: InventaireItem[]): Promise<Buffer> => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 40, size: 'A4', layout: 'landscape' });
      const buffers: Buffer[] = [];

      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', (err) => reject(err));

      // Header
      doc.fontSize(20).text('STOCKPRO ZIGUINCHOR', { align: 'center' });
      doc.fontSize(14).text('Rapport Global d\'Inventaire du Stock', { align: 'center' });
      doc.fontSize(10).text(`Généré le : ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}`, { align: 'center' });
      doc.moveDown(1.5);

      // Table Header settings
      const tableTop = 120;
      const headers = ['Produit', 'Code-barres', 'Famille', 'Stock Actuel', 'Stock Min', 'P. Vente (FCFA)', 'Val. Stock (FCFA)'];
      const colWidths = [160, 100, 110, 80, 70, 110, 130];
      const startX = 40;

      // Draw header
      doc.rect(startX, tableTop - 5, colWidths.reduce((a, b) => a + b, 0), 22).fill('#1e293b');
      doc.fillColor('#ffffff').fontSize(10).font('Helvetica-Bold');

      let currentX = startX;
      headers.forEach((header, idx) => {
        doc.text(header, currentX + 5, tableTop, { width: colWidths[idx] - 10, align: idx >= 3 ? 'right' : 'left' });
        currentX += colWidths[idx];
      });

      // Table Rows
      let currentY = tableTop + 25;
      doc.font('Helvetica').fontSize(9).fillColor('#000000');

      let totalValeurInventaire = 0;
      let totalArticles = 0;

      data.forEach((item, index) => {
        // Handle page overflow
        if (currentY > 520) {
          doc.addPage({ margin: 40, layout: 'landscape' });
          currentY = 40;

          // Redraw header on new page
          doc.rect(startX, currentY - 5, colWidths.reduce((a, b) => a + b, 0), 22).fill('#1e293b');
          doc.fillColor('#ffffff').fontSize(10).font('Helvetica-Bold');
          let headerX = startX;
          headers.forEach((header, idx) => {
            doc.text(header, headerX + 5, currentY, { width: colWidths[idx] - 10, align: idx >= 3 ? 'right' : 'left' });
            headerX += colWidths[idx];
          });
          currentY += 25;
          doc.font('Helvetica').fontSize(9).fillColor('#000000');
        }

        // Alternating background
        if (index % 2 === 1) {
          doc.rect(startX, currentY - 3, colWidths.reduce((a, b) => a + b, 0), 18).fill('#f8fafc');
          doc.fillColor('#000000');
        }

        const valStock = typeof item.valeurStock === 'number' ? item.valeurStock : parseFloat(item.valeurStock as any) || 0;
        totalValeurInventaire += valStock;
        totalArticles += item.stockTotal;

        const rowValues = [
          item.nom.length > 28 ? item.nom.substring(0, 26) + '...' : item.nom,
          item.codeBarres || '-',
          item.famille || '-',
          item.stockTotal.toString(),
          item.stockMin.toString(),
          Number(item.prixVente).toLocaleString('fr-FR'),
          valStock.toLocaleString('fr-FR'),
        ];

        let cellX = startX;
        rowValues.forEach((val, idx) => {
          doc.text(val, cellX + 5, currentY, { width: colWidths[idx] - 10, align: idx >= 3 ? 'right' : 'left' });
          cellX += colWidths[idx];
        });

        currentY += 18;
      });

      // Total summary box
      doc.moveDown(1.5);
      const summaryY = currentY + 15;
      if (summaryY < 520) {
        doc.rect(startX, summaryY, colWidths.reduce((a, b) => a + b, 0), 30).fill('#e2e8f0');
        doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(11);
        doc.text(`TOTAL ARTICLES : ${totalArticles.toLocaleString('fr-FR')} unités`, startX + 15, summaryY + 9);
        doc.text(
          `VALEUR TOTALE DU STOCK : ${totalValeurInventaire.toLocaleString('fr-FR')} FCFA`,
          startX + 350,
          summaryY + 9,
          { align: 'right', width: colWidths.reduce((a, b) => a + b, 0) - 370 }
        );
      }

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
};

export const generateInventaireExcel = async (data: InventaireItem[]): Promise<Buffer> => {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'StockPro Ziguinchor';
  workbook.created = new Date();

  const worksheet = workbook.addWorksheet('Inventaire Stock', {
    properties: { tabColor: { argb: 'FF0284C7' } },
  });

  // Title Row
  worksheet.mergeCells('A1:H1');
  const titleCell = worksheet.getCell('A1');
  titleCell.value = 'STOCKPRO ZIGUINCHOR - ÉTAT D\'INVENTAIRE DU STOCK';
  titleCell.font = { name: 'Arial', size: 16, bold: true, color: { argb: 'FFFFFFFF' } };
  titleCell.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF0F172A' },
  };
  titleCell.alignment = { horizontal: 'center', vertical: 'middle' };
  worksheet.getRow(1).height = 35;

  // Metadata Row
  worksheet.mergeCells('A2:H2');
  const subCell = worksheet.getCell('A2');
  subCell.value = `Généré le ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}`;
  subCell.font = { name: 'Arial', size: 10, italic: true };
  subCell.alignment = { horizontal: 'center' };
  worksheet.getRow(2).height = 20;

  // Header Row
  const headers = [
    { header: 'ID Produit', key: 'id', width: 20 },
    { header: 'Désignation Produit', key: 'nom', width: 35 },
    { header: 'Code-Barres', key: 'codeBarres', width: 18 },
    { header: 'Famille', key: 'famille', width: 22 },
    { header: 'Stock Total', key: 'stockTotal', width: 14 },
    { header: 'Stock Min', key: 'stockMin', width: 14 },
    { header: 'Prix Achat (FCFA)', key: 'prixAchat', width: 18 },
    { header: 'Prix Vente (FCFA)', key: 'prixVente', width: 18 },
    { header: 'Valeur Stock (FCFA)', key: 'valeurStock', width: 20 },
  ];

  const headerRow = worksheet.getRow(4);
  headers.forEach((h, idx) => {
    const cell = headerRow.getCell(idx + 1);
    cell.value = h.header;
    cell.font = { name: 'Arial', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF1E293B' },
    };
    cell.alignment = {
      horizontal: idx >= 4 ? 'right' : 'left',
      vertical: 'middle',
    };
    worksheet.getColumn(idx + 1).width = h.width;
  });
  headerRow.height = 25;

  // Add Data
  let rowIndex = 5;
  data.forEach((item) => {
    const row = worksheet.getRow(rowIndex);
    const pAchat = Number(item.prixAchat) || 0;
    const pVente = Number(item.prixVente) || 0;
    const vStock = Number(item.valeurStock) || 0;

    row.getCell(1).value = item.id;
    row.getCell(2).value = item.nom;
    row.getCell(3).value = item.codeBarres || '-';
    row.getCell(4).value = item.famille || '-';
    row.getCell(5).value = item.stockTotal;
    row.getCell(6).value = item.stockMin;
    row.getCell(7).value = pAchat;
    row.getCell(8).value = pVente;
    row.getCell(9).value = vStock;

    // Number formats
    row.getCell(7).numFmt = '#,##0';
    row.getCell(8).numFmt = '#,##0';
    row.getCell(9).numFmt = '#,##0';

    if (rowIndex % 2 === 0) {
      for (let c = 1; c <= 9; c++) {
        row.getCell(c).fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFF8FAFC' },
        };
      }
    }
    rowIndex++;
  });

  // Summary Row
  const totalRow = worksheet.getRow(rowIndex + 1);
  totalRow.getCell(2).value = 'TOTAL GÉNÉRAL';
  totalRow.getCell(2).font = { bold: true };
  totalRow.getCell(5).value = { formula: `SUM(E5:E${rowIndex - 1})` };
  totalRow.getCell(5).font = { bold: true };
  totalRow.getCell(9).value = { formula: `SUM(I5:I${rowIndex - 1})` };
  totalRow.getCell(9).font = { bold: true };
  totalRow.getCell(9).numFmt = '#,##0';
  totalRow.height = 22;

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
};

export const generateBonCommandePDF = async (bonCommande: BonCommandeExportData): Promise<Buffer> => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 40, size: 'A4' });
      const buffers: Buffer[] = [];

      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', (err) => reject(err));

      // Header Brand
      doc.fontSize(22).font('Helvetica-Bold').text('STOCKPRO ZIGUINCHOR', 40, 40);
      doc.fontSize(10).font('Helvetica').text('Rue du Commerce, Ziguinchor, Sénégal');
      doc.text('Tél : +221 33 991 00 00 | Email : contact@stockpro.sn');
      doc.moveDown(1);

      // Order Reference Box
      doc.rect(340, 40, 215, 75).fill('#f1f5f9');
      doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(14);
      doc.text('BON DE COMMANDE', 350, 48);
      doc.font('Helvetica').fontSize(10);
      doc.text(`Réf : ${bonCommande.reference}`, 350, 68);
      doc.text(`Date : ${new Date(bonCommande.dateCommande).toLocaleDateString('fr-FR')}`, 350, 82);
      doc.text(`Statut : ${bonCommande.statut}`, 350, 96);

      // Supplier Info
      const startSupplierY = 135;
      doc.rect(40, startSupplierY, 260, 90).stroke('#cbd5e1');
      doc.font('Helvetica-Bold').fontSize(11).text('FOURNISSEUR :', 50, startSupplierY + 10);
      doc.font('Helvetica').fontSize(10);
      doc.text(bonCommande.fournisseur.nom, 50, startSupplierY + 26);
      if (bonCommande.fournisseur.contact) {
        doc.text(`Attn : ${bonCommande.fournisseur.contact}`, 50, startSupplierY + 40);
      }
      if (bonCommande.fournisseur.telephone) {
        doc.text(`Tél : ${bonCommande.fournisseur.telephone}`, 50, startSupplierY + 54);
      }
      if (bonCommande.fournisseur.adresse) {
        doc.text(`Adresse : ${bonCommande.fournisseur.adresse}`, 50, startSupplierY + 68);
      }

      // Delivery info if any
      doc.rect(315, startSupplierY, 240, 90).stroke('#cbd5e1');
      doc.font('Helvetica-Bold').fontSize(11).text('LIVRAISON :', 325, startSupplierY + 10);
      doc.font('Helvetica').fontSize(10);
      doc.text('Entrepôt Central StockPro Ziguinchor', 325, startSupplierY + 26);
      doc.text('Ziguinchor, Sénégal', 325, startSupplierY + 40);
      if (bonCommande.dateLivraison) {
        doc.text(`Livraison prévue : ${new Date(bonCommande.dateLivraison).toLocaleDateString('fr-FR')}`, 325, startSupplierY + 54);
      }

      // Items Table
      const tableTop = 245;
      doc.rect(40, tableTop, 515, 22).fill('#1e293b');
      doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(10);
      doc.text('Désignation Produit', 50, tableTop + 6, { width: 230 });
      doc.text('Quantité', 290, tableTop + 6, { width: 60, align: 'right' });
      doc.text('Prix Unit. (FCFA)', 360, tableTop + 6, { width: 90, align: 'right' });
      doc.text('Total (FCFA)', 460, tableTop + 6, { width: 85, align: 'right' });

      let currentY = tableTop + 25;
      doc.font('Helvetica').fontSize(9).fillColor('#000000');

      bonCommande.lignes.forEach((ligne, idx) => {
        if (idx % 2 === 1) {
          doc.rect(40, currentY - 2, 515, 18).fill('#f8fafc');
          doc.fillColor('#000000');
        }

        const pU = Number(ligne.prixUnitaire) || 0;
        const sT = Number(ligne.sousTotal) || 0;

        doc.text(ligne.produitNom, 50, currentY, { width: 230 });
        doc.text(ligne.quantite.toString(), 290, currentY, { width: 60, align: 'right' });
        doc.text(pU.toLocaleString('fr-FR'), 360, currentY, { width: 90, align: 'right' });
        doc.text(sT.toLocaleString('fr-FR'), 460, currentY, { width: 85, align: 'right' });

        currentY += 18;
      });

      // Total Box
      currentY += 10;
      doc.rect(340, currentY, 215, 30).fill('#0f172a');
      doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(11);
      doc.text('MONTANT TOTAL :', 350, currentY + 9);
      const totalAmount = Number(bonCommande.montantTotal) || 0;
      doc.text(`${totalAmount.toLocaleString('fr-FR')} FCFA`, 450, currentY + 9, { width: 95, align: 'right' });

      // Notes
      if (bonCommande.notes) {
        currentY += 45;
        doc.fillColor('#000000').font('Helvetica-Bold').fontSize(10).text('Notes & Instructions :', 40, currentY);
        doc.font('Helvetica').fontSize(9).text(bonCommande.notes, 40, currentY + 14, { width: 515 });
      }

      // Footer signature
      const footerY = 680;
      doc.fontSize(10).font('Helvetica-Bold').text('Pour StockPro Ziguinchor', 40, footerY);
      doc.text('Visa & Cachet :', 40, footerY + 15);

      doc.text('Pour le Fournisseur', 380, footerY);
      doc.text('Bon pour accord :', 380, footerY + 15);

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
};

export const exportService = {
  generateInventairePDF,
  generateInventaireExcel,
  generateBonCommandePDF,
};
