const fs = require('fs');
const path = require('path');
const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  Table,
  TableRow,
  TableCell,
  WidthType,
  ImageRun,
  PageBreak,
  Header,
  Footer,
  PageNumber,
  BorderStyle,
  ShadingType,
  VerticalAlign,
} = require('docx');

const CAPTURES_DIR = 'C:\\Users\\user\\.gemini\\antigravity\\brain\\cb530461-57ab-4f21-a95a-a1bdd799d3dd\\captures';
const UASZ_LOGO_PATH = path.join(__dirname, 'temp_docx_extract', 'word', 'media', 'image1.jpeg');

const OUTPUT_PATHS = [
  'C:\\Users\\user\\Desktop\\Rapport_UASZ_StockPro_Complet_Diagrammes_et_Captures.docx',
  'C:\\Users\\user\\Desktop\\Rapport_Final_UASZ_StockPro_HD_Complet.docx',
  'C:\\Users\\user\\Desktop\\Rapport_Stage_UASZ_StockPro_Ziguinchor.docx',
  'C:\\Users\\user\\Downloads\\Rapport_UASZ_StockPro_Complet_Diagrammes_et_Captures.docx',
  'C:\\Users\\user\\Downloads\\Rapport_Final_UASZ_StockPro_HD_Complet.docx',
  'C:\\Users\\user\\Downloads\\Rapport_Stage_UASZ_StockPro_Ziguinchor.docx',
  'C:\\Users\\user\\.gemini\\antigravity\\scratch\\stockpro-ziguinchor\\Rapport_Stage_UASZ_StockPro_Ziguinchor.docx',
  'C:\\Users\\user\\.gemini\\antigravity\\brain\\cb530461-57ab-4f21-a95a-a1bdd799d3dd\\Rapport_Stage_UASZ_StockPro_Ziguinchor.docx',
];

// ═══════════════════════════════════════════════════════════════════════════
// HELPERS TYPOGRAPHIQUES GRANDE TAILLE & HAUTE LISIBILITÉ (MODÈLE UASZ)
// Tailles docx en demi-points : 26 = 13pt, 30 = 15pt, 36 = 18pt, 24 = 12pt
// ═══════════════════════════════════════════════════════════════════════════

function h1(text) {
  return new Paragraph({
    children: [new TextRun({ text, bold: true, size: 36, color: '1E3A8A', font: 'Arial' })],
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 320, after: 180 },
    border: {
      bottom: { color: '1E3A8A', space: 6, style: BorderStyle.SINGLE, size: 16 },
    },
  });
}

function h2(text) {
  return new Paragraph({
    children: [new TextRun({ text, bold: true, size: 30, color: '0F172A', font: 'Arial' })],
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 260, after: 130 },
  });
}

function h3(text) {
  return new Paragraph({
    children: [new TextRun({ text, bold: true, size: 27, color: '0369A1', font: 'Arial' })],
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 220, after: 100 },
  });
}

function p(text, bold = false) {
  return new Paragraph({
    children: [new TextRun({ text, bold, size: 26, color: '1E293B', font: 'Arial' })],
    alignment: AlignmentType.JUSTIFIED,
    spacing: { after: 130, line: 318 },
  });
}

function pLead(prefix, text) {
  return new Paragraph({
    children: [
      new TextRun({ text: prefix + ' ', bold: true, size: 26, color: '1E3A8A', font: 'Arial' }),
      new TextRun({ text, size: 26, color: '1E293B', font: 'Arial' }),
    ],
    alignment: AlignmentType.JUSTIFIED,
    spacing: { after: 130, line: 318 },
  });
}

function bullet(text, boldPrefix = '') {
  const children = [];
  if (boldPrefix) {
    children.push(new TextRun({ text: boldPrefix + ' ', bold: true, size: 25, color: '0F172A', font: 'Arial' }));
  }
  children.push(new TextRun({ text, size: 25, color: '1E293B', font: 'Arial' }));
  return new Paragraph({
    children,
    bullet: { level: 0 },
    alignment: AlignmentType.JUSTIFIED,
    spacing: { after: 95, line: 305 },
  });
}

function pageBreak() {
  return new Paragraph({ children: [new PageBreak()] });
}

function styledTable(headers, rows, colWidthsPercent = null, headerFill = '1E3A8A') {
  const tableRows = [];

  tableRows.push(
    new TableRow({
      tableHeader: true,
      children: headers.map((h, idx) =>
        new TableCell({
          width: colWidthsPercent ? { size: colWidthsPercent[idx], type: WidthType.PERCENTAGE } : undefined,
          shading: { fill: headerFill, type: ShadingType.CLEAR, color: 'auto' },
          verticalAlign: VerticalAlign.CENTER,
          margins: { top: 115, bottom: 115, left: 120, right: 120 },
          children: [
            new Paragraph({
              children: [new TextRun({ text: h, bold: true, color: 'FFFFFF', size: 23, font: 'Arial' })],
            }),
          ],
        })
      ),
    })
  );

  rows.forEach((row, rIdx) => {
    const bgFill = rIdx % 2 === 1 ? 'F8FAFC' : 'FFFFFF';
    tableRows.push(
      new TableRow({
        children: row.map((cellText, cIdx) => {
          const str = String(cellText ?? '');
          const isSuccess = str === 'SUCCÈS' || str === 'Oui' || str === 'PASSÉ (100%)' || str === 'Validé';
          const isWarn = str === 'Non' || str.includes('403');
          let textColor = '0F172A';
          let isBold = cIdx === 0;
          if (isSuccess) {
            textColor = '15803D';
            isBold = true;
          } else if (isWarn && str === 'Non') {
            textColor = '64748B';
          }
          return new TableCell({
            width: colWidthsPercent ? { size: colWidthsPercent[cIdx], type: WidthType.PERCENTAGE } : undefined,
            shading: { fill: bgFill, type: ShadingType.CLEAR, color: 'auto' },
            verticalAlign: VerticalAlign.CENTER,
            margins: { top: 100, bottom: 100, left: 115, right: 115 },
            children: [
              new Paragraph({
                spacing: { line: 276 },
                children: [new TextRun({ text: str, bold: isBold, color: textColor, size: 22, font: 'Arial' })],
              }),
            ],
          });
        }),
      })
    );
  });

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: tableRows,
    margins: { top: 110, bottom: 160 },
  });
}

function figureBlock(fileName, caption, width = 668, height = 418) {
  const filePath = path.join(CAPTURES_DIR, fileName);
  if (!fs.existsSync(filePath)) {
    return [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: `[Illustration : ${caption}]`, italics: true, size: 24, color: '64748B', font: 'Arial' })],
      }),
    ];
  }
  const imgBuffer = fs.readFileSync(filePath);
  return [
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({
          children: [
            new TableCell({
              shading: { fill: 'FFFFFF', type: ShadingType.CLEAR, color: 'auto' },
              margins: { top: 60, bottom: 60, left: 60, right: 60 },
              borders: {
                top: { style: BorderStyle.SINGLE, size: 8, color: 'CBD5E1' },
                bottom: { style: BorderStyle.SINGLE, size: 8, color: 'CBD5E1' },
                left: { style: BorderStyle.SINGLE, size: 8, color: 'CBD5E1' },
                right: { style: BorderStyle.SINGLE, size: 8, color: 'CBD5E1' },
              },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new ImageRun({
                      data: imgBuffer,
                      type: 'png',
                      transformation: { width, height },
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: caption,
          italics: true,
          bold: true,
          size: 23,
          color: '1E3A8A',
          font: 'Arial',
        }),
      ],
      spacing: { before: 70, after: 150 },
    }),
  ];
}

// Fiche explicative claire, nette, structurée et à grande police sous CHAQUE DIAGRAMME UML
function diagramCard({ num, title, fileName, caption, goal, readingDesc, implDesc, imgW = 668, imgH = 390 }) {
  return [
    new Paragraph({
      spacing: { before: 230, after: 110 },
      shading: { fill: 'DCFCE7', type: ShadingType.CLEAR, color: 'auto' },
      border: {
        left: { style: BorderStyle.SINGLE, size: 24, color: '14532D' },
      },
      children: [
        new TextRun({
          text: `  Diagramme ${num} — ${title}`,
          bold: true,
          size: 28,
          color: '14532D',
          font: 'Arial',
        }),
      ],
    }),
    ...figureBlock(fileName, caption, imgW, imgH),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({
          children: [
            new TableCell({
              shading: { fill: 'F8FAFC', type: ShadingType.CLEAR, color: 'auto' },
              margins: { top: 125, bottom: 125, left: 160, right: 160 },
              borders: {
                top: { style: BorderStyle.SINGLE, size: 6, color: 'CBD5E1' },
                bottom: { style: BorderStyle.SINGLE, size: 6, color: 'CBD5E1' },
                left: { style: BorderStyle.SINGLE, size: 20, color: '14532D' },
                right: { style: BorderStyle.SINGLE, size: 6, color: 'CBD5E1' },
              },
              children: [
                new Paragraph({
                  alignment: AlignmentType.JUSTIFIED,
                  spacing: { after: 95, line: 305 },
                  children: [
                    new TextRun({ text: '• Objectif du diagramme UML : ', bold: true, size: 25, color: '14532D', font: 'Arial' }),
                    new TextRun({ text: goal, size: 25, color: '0F172A', font: 'Arial' }),
                  ],
                }),
                new Paragraph({
                  alignment: AlignmentType.JUSTIFIED,
                  spacing: { after: 95, line: 305 },
                  children: [
                    new TextRun({ text: '• Lecture détaillée des éléments & flux : ', bold: true, size: 25, color: '1E3A8A', font: 'Arial' }),
                    new TextRun({ text: readingDesc, size: 25, color: '0F172A', font: 'Arial' }),
                  ],
                }),
                new Paragraph({
                  alignment: AlignmentType.JUSTIFIED,
                  spacing: { after: 20, line: 305 },
                  children: [
                    new TextRun({ text: '• Traduction technique dans StockPro : ', bold: true, size: 25, color: '0369A1', font: 'Arial' }),
                    new TextRun({ text: implDesc, size: 25, color: '0F172A', font: 'Arial' }),
                  ],
                }),
              ],
            }),
          ],
        }),
      ],
    }),
    new Paragraph({ spacing: { after: 140 }, children: [new TextRun({ text: '' })] }),
  ];
}

// Fiche explicative claire, nette, structurée et à grande police sous CHAQUE capture d'interface
function interfaceCard({ num, title, fileName, caption, role, layoutDesc, actionsDesc, techDesc, imgW = 668, imgH = 418 }) {
  const autoCaption = caption.replace(/^Figure\s+\d+\s*:\s*/, `Figure ${parseInt(num, 10) + 14} : `);
  return [
    new Paragraph({
      spacing: { before: 240, after: 110 },
      shading: { fill: 'EFF6FF', type: ShadingType.CLEAR, color: 'auto' },
      border: {
        left: { style: BorderStyle.SINGLE, size: 24, color: '1E3A8A' },
      },
      children: [
        new TextRun({
          text: `  Interface ${num} — ${title}`,
          bold: true,
          size: 28,
          color: '1E3A8A',
          font: 'Arial',
        }),
      ],
    }),
    ...figureBlock(fileName, autoCaption, imgW, imgH),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({
          children: [
            new TableCell({
              shading: { fill: 'F8FAFC', type: ShadingType.CLEAR, color: 'auto' },
              margins: { top: 130, bottom: 130, left: 160, right: 160 },
              borders: {
                top: { style: BorderStyle.SINGLE, size: 6, color: 'CBD5E1' },
                bottom: { style: BorderStyle.SINGLE, size: 6, color: 'CBD5E1' },
                left: { style: BorderStyle.SINGLE, size: 20, color: 'C96C8E' },
                right: { style: BorderStyle.SINGLE, size: 6, color: 'CBD5E1' },
              },
              children: [
                new Paragraph({
                  alignment: AlignmentType.JUSTIFIED,
                  spacing: { after: 95, line: 305 },
                  children: [
                    new TextRun({ text: '• Profil & Objectif métier : ', bold: true, size: 25, color: '1E3A8A', font: 'Arial' }),
                    new TextRun({ text: role, size: 25, color: '0F172A', font: 'Arial' }),
                  ],
                }),
                new Paragraph({
                  alignment: AlignmentType.JUSTIFIED,
                  spacing: { after: 95, line: 305 },
                  children: [
                    new TextRun({ text: '• Organisation visuelle de l’écran : ', bold: true, size: 25, color: '1E3A8A', font: 'Arial' }),
                    new TextRun({ text: layoutDesc, size: 25, color: '0F172A', font: 'Arial' }),
                  ],
                }),
                new Paragraph({
                  alignment: AlignmentType.JUSTIFIED,
                  spacing: { after: 95, line: 305 },
                  children: [
                    new TextRun({ text: '• Fonctionnalités & Actions disponibles : ', bold: true, size: 25, color: '1E3A8A', font: 'Arial' }),
                    new TextRun({ text: actionsDesc, size: 25, color: '0F172A', font: 'Arial' }),
                  ],
                }),
                new Paragraph({
                  alignment: AlignmentType.JUSTIFIED,
                  spacing: { after: 20, line: 305 },
                  children: [
                    new TextRun({ text: '• Fonctionnement technique & Sécurité : ', bold: true, size: 25, color: '14532D', font: 'Arial' }),
                    new TextRun({ text: techDesc, size: 25, color: '0F172A', font: 'Arial' }),
                  ],
                }),
              ],
            }),
          ],
        }),
      ],
    }),
    new Paragraph({ spacing: { after: 140 }, children: [new TextRun({ text: '' })] }),
  ];
}

function codeBox(lines) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            shading: { fill: 'F8FAFC', type: ShadingType.CLEAR, color: 'auto' },
            margins: { top: 120, bottom: 120, left: 150, right: 150 },
            borders: {
              top: { style: BorderStyle.SINGLE, size: 8, color: 'CBD5E1' },
              bottom: { style: BorderStyle.SINGLE, size: 8, color: 'CBD5E1' },
              left: { style: BorderStyle.SINGLE, size: 22, color: '1E3A8A' },
              right: { style: BorderStyle.SINGLE, size: 8, color: 'CBD5E1' },
            },
            children: lines.map(
              (line) =>
                new Paragraph({
                  children: [new TextRun({ text: line, font: 'Consolas', size: 22, color: '0F172A' })],
                  spacing: { after: 35, line: 260 },
                })
            ),
          }),
        ],
      }),
    ],
  });
}

async function generateReport() {
  const logoChildren = [];
  if (fs.existsSync(UASZ_LOGO_PATH)) {
    const logoBuf = fs.readFileSync(UASZ_LOGO_PATH);
    logoChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 80, after: 100 },
        children: [
          new ImageRun({
            data: logoBuf,
            type: 'jpg',
            transformation: { width: 145, height: 140 },
          }),
        ],
      })
    );
  }

  const doc = new Document({
    styles: {
      default: {
        document: {
          run: { font: 'Arial', size: 26, color: '1E293B' },
        },
        heading1: {
          run: { font: 'Arial', size: 36, bold: true, color: '1E3A8A' },
        },
        heading2: {
          run: { font: 'Arial', size: 30, bold: true, color: '0F172A' },
        },
        heading3: {
          run: { font: 'Arial', size: 27, bold: true, color: '0369A1' },
        },
      },
    },
    sections: [
      // ═══════════════════════════════════════════════════════════════════════
      // SECTION 1 : PAGE DE GARDE OFFICIELLE UASZ (GRANDE POLICE LISIBLE)
      // ═══════════════════════════════════════════════════════════════════════
      {
        properties: {
          page: { margin: { top: 820, bottom: 820, left: 820, right: 820 } },
        },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 70 },
            children: [
              new TextRun({
                text: 'UNIVERSITÉ ASSANE SECK DE ZIGUINCHOR',
                bold: true,
                size: 34,
                color: '14532D',
                font: 'Arial',
              }),
            ],
          }),

          ...logoChildren,

          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 50 },
            children: [
              new TextRun({ text: 'UFR DES SCIENCES ET TECHNOLOGIES', bold: true, size: 28, color: '0F172A', font: 'Arial' }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 40 },
            children: [
              new TextRun({ text: 'Département Informatique', bold: true, size: 26, color: '1E293B', font: 'Arial' }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 140 },
            children: [
              new TextRun({ text: 'Licence en Ingénierie Informatique', bold: true, italics: true, size: 26, color: '1E3A8A', font: 'Arial' }),
            ],
          }),

          new Paragraph({
            alignment: AlignmentType.CENTER,
            border: { bottom: { style: BorderStyle.SINGLE, size: 16, color: '14532D', space: 4 } },
            spacing: { after: 150 },
            children: [new TextRun({ text: '' })],
          }),

          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 50, after: 110 },
            children: [
              new TextRun({
                text: 'Projet opérationnel (Rapport de Projet L3)',
                bold: true,
                size: 28,
                color: '1E3A8A',
                font: 'Arial',
              }),
            ],
          }),

          new Paragraph({
            alignment: AlignmentType.CENTER,
            shading: { fill: 'F8FAFC', type: ShadingType.CLEAR, color: 'auto' },
            border: {
              top: { style: BorderStyle.SINGLE, size: 12, color: '1E3A8A' },
              bottom: { style: BorderStyle.SINGLE, size: 12, color: '1E3A8A' },
              left: { style: BorderStyle.SINGLE, size: 12, color: '1E3A8A' },
              right: { style: BorderStyle.SINGLE, size: 12, color: '1E3A8A' },
            },
            spacing: { before: 70, after: 200, line: 320 },
            children: [
              new TextRun({ text: 'Projet : ', bold: true, size: 27, color: '14532D', font: 'Arial' }),
              new TextRun({
                text: 'Conception et implémentation d’une plateforme web intelligente multi-dépôts de gestion des stocks de quincaillerie avec espaces métiers dédiés, alertes proactives et paiements mobiles (StockPro Ziguinchor)',
                bold: true,
                size: 26,
                color: '0F172A',
                font: 'Arial',
              }),
            ],
          }),

          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 55, type: WidthType.PERCENTAGE },
                    margins: { top: 130, bottom: 130, left: 150, right: 150 },
                    shading: { fill: 'F8FAFC', type: ShadingType.CLEAR, color: 'auto' },
                    children: [
                      new Paragraph({
                        spacing: { after: 85 },
                        children: [new TextRun({ text: 'Présenté et soutenu par :', bold: true, underline: {}, size: 24, color: '1E3A8A', font: 'Arial' })],
                      }),
                      new Paragraph({
                        spacing: { after: 65 },
                        children: [
                          new TextRun({ text: '202300449  —  ', bold: true, size: 24, color: '14532D', font: 'Arial' }),
                          new TextRun({ text: 'Mame Diarra NDIAYE', bold: true, size: 25, color: '0F172A', font: 'Arial' }),
                        ],
                      }),
                      new Paragraph({
                        children: [
                          new TextRun({ text: '202101544  —  ', bold: true, size: 24, color: '14532D', font: 'Arial' }),
                          new TextRun({ text: 'Mame Faty DIOP', bold: true, size: 25, color: '0F172A', font: 'Arial' }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    width: { size: 45, type: WidthType.PERCENTAGE },
                    margins: { top: 130, bottom: 130, left: 150, right: 150 },
                    shading: { fill: 'F8FAFC', type: ShadingType.CLEAR, color: 'auto' },
                    verticalAlign: VerticalAlign.CENTER,
                    children: [
                      new Paragraph({
                        spacing: { after: 85 },
                        children: [new TextRun({ text: 'Encadrant / Maître de stage :', bold: true, underline: {}, size: 24, color: '1E3A8A', font: 'Arial' })],
                      }),
                      new Paragraph({
                        spacing: { after: 45 },
                        children: [new TextRun({ text: 'M. NIANG', bold: true, size: 28, color: '0F172A', font: 'Arial' })],
                      }),
                      new Paragraph({
                        children: [new TextRun({ text: 'Enseignant-Chercheur — Département Informatique (UASZ)', italics: true, size: 21, color: '334155', font: 'Arial' })],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),

          new Paragraph({
            spacing: { before: 170, after: 80 },
            children: [new TextRun({ text: 'Membres du jury :', bold: true, size: 24, color: '0F172A', font: 'Arial' })],
          }),

          styledTable(
            ['Prénom et nom', 'Grade', 'Qualité', 'Structure'],
            [
              ['................................................', '........................', 'Président du Jury', 'UASZ'],
              ['................................................', '........................', 'Examinateur / Rapporteur', 'UASZ'],
              ['................................................', '........................', 'Examinateur', 'UASZ'],
              ['M. NIANG', 'Enseignant-Chercheur', 'Encadrant', 'Département Informatique — UASZ'],
              ['................................................', '........................', 'Membre invité', 'UASZ'],
            ],
            [34, 20, 22, 24],
            '14532D'
          ),

          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 120 },
            children: [
              new TextRun({ text: 'Année universitaire : 2025-2026', bold: true, size: 26, color: '0F172A', font: 'Arial' }),
            ],
          }),
        ],
      },

      // ═══════════════════════════════════════════════════════════════════════
      // SECTION 2 : CORPS DU RAPPORT PAGINÉ (PLEINE LARGEUR & GRANDE POLICE)
      // ═══════════════════════════════════════════════════════════════════════
      {
        properties: {
          page: { margin: { top: 850, bottom: 850, left: 780, right: 780 } },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                border: { bottom: { color: 'CBD5E1', space: 4, style: BorderStyle.SINGLE, size: 6 } },
                children: [
                  new TextRun({
                    text: 'UASZ — Licence en Ingénierie Informatique | StockPro Ziguinchor (2025-2026)',
                    italics: true,
                    size: 20,
                    color: '475569',
                    font: 'Arial',
                  }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                border: { top: { color: 'CBD5E1', space: 4, style: BorderStyle.SINGLE, size: 6 } },
                children: [
                  new TextRun({
                    text: 'Mame Diarra NDIAYE (202300449) & Mame Faty DIOP (202101544) — Encadrant : M. NIANG  |  Page ',
                    size: 20,
                    color: '334155',
                    font: 'Arial',
                  }),
                  new TextRun({ children: [PageNumber.CURRENT], bold: true, size: 21, color: '1E3A8A', font: 'Arial' }),
                  new TextRun({ text: ' / ', size: 20, color: '334155', font: 'Arial' }),
                  new TextRun({ children: [PageNumber.TOTAL_PAGES], bold: true, size: 21, color: '1E3A8A', font: 'Arial' }),
                ],
              }),
            ],
          }),
        },
        children: [
          // ───────────────────────────────────────────────────────────────────
          // REMERCIEMENTS
          // ───────────────────────────────────────────────────────────────────
          h1('Remerciements'),
          p('Au terme de ce projet opérationnel réalisé dans le cadre de l’obtention de la Licence en Ingénierie Informatique à l’Université Assane Seck de Ziguinchor (UASZ), nous tenons à exprimer notre profonde reconnaissance à l’ensemble des personnes qui ont contribué, de près ou de loin, à l’aboutissement de ce travail.'),
          bullet('Nous adressons nos remerciements les plus sincères et respectueux à notre encadrant, Monsieur NIANG, pour sa disponibilité constante, la rigueur de son suivi méthodologique, ses conseils techniques avisés et ses exigences de qualité logicielle qui nous ont guidées à chaque étape de ce projet.', 'À notre encadrant Monsieur NIANG :'),
          bullet('Nous exprimons toute notre gratitude au Chef du Département Informatique ainsi qu’à l’ensemble du corps professoral et administratif de l’UFR des Sciences et Technologies de l’Université Assane Seck de Ziguinchor pour la richesse et la solidité des enseignements dispensés tout au long de notre cursus universitaire.', 'Au corps enseignant de l’UASZ :'),
          bullet('Nous remercions chaleureusement les honorables membres du jury pour l’honneur qu’ils nous font en acceptant d’évaluer ce rapport et d’apprécier notre travail lors de la soutenance.', 'Aux membres du jury :'),
          bullet('Nous remercions les gérants, gestionnaires de dépôts et vendeurs des quincailleries de Ziguinchor (quartiers Escale, Boucotte, Tilène et Boutout) pour leur accueil et le partage concret de leurs réalités terrain.', 'Aux professionnels de Ziguinchor :'),
          bullet('Enfin, nous dédions une pensée émue et reconnaissante à nos parents, nos familles et nos camarades de promotion pour leur soutien moral indéfectible, leurs prières et leurs encouragements constants.', 'À nos familles et proches :'),

          pageBreak(),

          // ───────────────────────────────────────────────────────────────────
          // RÉSUMÉ TECHNIQUE
          // ───────────────────────────────────────────────────────────────────
          h1('Résumé technique'),
          pLead('Contexte :', 'À Ziguinchor et en Casamance, la forte croissance des chantiers de construction (BTP) accroît considérablement les flux d’articles de quincaillerie (ciment, fers à béton, tuyauterie PVC, peintures, outillage) répartis entre plusieurs sites (magasin principal au comptoir et entrepôts périphériques). Or, la gestion manuelle sur cahiers ou feuilles isolées entraîne des ruptures de stock imprévues, des pertes par péremption, des écarts de caisse et une absence de cloisonnement entre les profils d’utilisateurs.'),
          pLead('Mission principale :', 'Concevoir, développer, tester et déployer l’application web Full-Stack « StockPro Ziguinchor », offrant six espaces métiers distincts et sécurisés (Administrateur, Gestionnaire de Stock, Vendeur Comptoir, Gestionnaire des Commandes, Fournisseur Partenaire et Client BTP). La solution assure l’ajout collaboratif de nouveaux articles (par l’Administrateur, le Gestionnaire et le Vendeur), la déduction atomique du stock en caisse, un Centre des Alertes proactif refondu selon une ergonomie SaaS moderne, la traçabilité par QR Code et l’intégration des paiements mobiles locaux (Wave et Orange Money).'),
          pLead('Stack technique :', 'Couche présentation développée sous React 18, TypeScript 5, Vite 5, TanStack React Query v5, Recharts et Lucide React. Couche métier et API RESTful bâties sur Node.js, Express.js, TypeScript, Prisma ORM (transactions ACID sur SQLite 3 / PostgreSQL), sécurité JWT + Bcrypt + Helmet + validation Zod, génération documentaire PDFKit / ExcelJS, documentation interactive OpenAPI 3.0 (Swagger), tests automatisés Vitest & Supertest (26/26 tests validés) et déploiement Cloud unifié (Docker & Vercel Serverless Node 22).'),
          pLead('Méthode de gestion de projet :', 'Conduite itérative et incrémentale selon la méthodologie Agile Scrum structurée en quatre sprints de deux semaines, appuyée par un tableau Kanban de suivi des tâches, une gestion de versions Git sur branche principale et une répartition équilibrée des responsabilités au sein du binôme.'),
          p('Mots-clés : Génie Logiciel, Gestion de Stock Multi-Dépôts, Quincaillerie, RBAC Multi-Profils, Centre des Alertes, Transactions ACID, React 18, TypeScript, Express, Prisma ORM, Vitest, Déploiement Cloud, Ziguinchor.', true),

          pageBreak(),

          // ───────────────────────────────────────────────────────────────────
          // GLOSSAIRE ET SIGLES + SOMMAIRE
          // ───────────────────────────────────────────────────────────────────
          h1('Glossaire et sigles'),
          styledTable(
            ['Sigle / Terme', 'Signification et définition technique dans le projet'],
            [
              ['ACID', 'Atomicité, Cohérence, Isolation, Durabilité — Propriétés garantissant qu’une transaction SQL s’exécute intégralement ou est annulée sans corrompre le stock.'],
              ['API REST', 'Application Programming Interface / Representational State Transfer — Interface d’échange HTTP structurée autour de ressources JSON normalisées.'],
              ['BTP', 'Bâtiment et Travaux Publics — Secteur d’activité principal des clients et partenaires de la quincaillerie.'],
              ['CI/CD', 'Continuous Integration / Continuous Delivery — Automatisation de la compilation, des tests et du déploiement Cloud.'],
              ['EAN-13', 'European Article Numbering — Standard de code-barres commercial utilisé pour identifier chaque article (préfixe 604).'],
              ['FCFA (XOF)', 'Franc de la Communauté Financière Africaine — Devise monétaire de valorisation des stocks, ventes et factures.'],
              ['JWT', 'JSON Web Token (RFC 7519) — Jeton cryptographique signé transportant l’identité et le rôle métier de l’utilisateur connecté.'],
              ['KPI', 'Key Performance Indicator — Indicateur clé de performance affiché sur les tableaux de bord (ruptures, chiffre d’affaires, alertes).'],
              ['MLD', 'Modèle Logique de Données — Schéma relationnel normalisé précisant les tables, clés primaires (PK) et clés étrangères (FK).'],
              ['OM', 'Orange Money — Moyen de paiement mobile opéré au Sénégal, pris en charge aux côtés de Wave et des espèces.'],
              ['OpenAPI / Swagger', 'Spécification standardisée permettant de documenter et tester interactivement tous les endpoints de l’API REST (/api-docs).'],
              ['ORM', 'Object-Relational Mapping — Couche d’abstraction typée entre les objets TypeScript et les tables relationnelles (Prisma ORM).'],
              ['RBAC', 'Role-Based Access Control — Mécanisme de sécurité restreignant les interfaces et les routes API selon le rôle métier actif.'],
              ['SGBD', 'Système de Gestion de Base de Données (SQLite 3 embarqué et PostgreSQL 16 pour montée en charge).'],
              ['SPA', 'Single Page Application — Application web monopage fluide chargée dynamiquement côté navigateur sans rechargement complet.'],
              ['UASZ', 'Université Assane Seck de Ziguinchor.'],
              ['UML', 'Unified Modeling Language — Langage standardisé de modélisation graphique orientée objet pour l’analyse et la conception.'],
            ],
            [24, 76]
          ),

          h2('Sommaire général du rapport'),
          styledTable(
            ['Chapitre / Section', 'Contenu détaillé conforme au canevas UASZ'],
            [
              ['Remerciements, Résumé technique & Glossaire', 'Reconnaissance académique, synthèse d’ingénierie et terminologie complète'],
              ['Introduction générale', 'Contexte casamançais, problématique technique, objectifs GL et annonce du plan'],
              ['1. Gestion de projet et approche méthodologique', 'Contexte GL, Scrum/Kanban (Diagramme 01), qualité, justification des choix, rôles du binôme'],
              ['2. Spécification et Analyse des besoins', 'Enquêtes, acteurs, besoins, User Stories et 7 Diagrammes UML d’analyse expliqués (Diagrammes 02 à 08)'],
              ['3. Conception du système (Génie Logiciel)', 'Architecture 3-Tiers, Patterns, MLD et 6 Diagrammes GL expliqués (Diagrammes 09 à 14 : Composants, Packages, Classes, Objets, Déploiement)'],
              ['4. Implémentation et test fonctionnel', 'Outils, algorithmes ACID, gestion d’exceptions, les 26 Captures HD expliquées (Interfaces 01 à 26) et les 26 tests Vitest'],
              ['5. Conclusion générale & Bibliographie', 'Bilan du projet, difficultés surmontées, perspectives d’évolution et références'],
            ],
            [38, 62]
          ),

          h2('Répertoire complet des 14 Diagrammes UML & Génie Logiciel intégrés'),
          styledTable(
            ['N°', 'Intitulé du Diagramme UML / Génie Logiciel', 'Chapitre'],
            [
              ['Diagramme 01', 'Planification Agile Scrum & Flux Kanban en 4 Sprints (Figure 1)', 'Chapitre 1'],
              ['Diagramme 02', 'Diagramme Global des Cas d’Utilisation UML — 6 Acteurs & RBAC (Figure 2)', 'Chapitre 2'],
              ['Diagramme 03', 'Cas d’Utilisation Détaillé — Espace Vendeur Comptoir & Ajout Produit (Figure 3)', 'Chapitre 2'],
              ['Diagramme 04', 'Diagramme de Séquence — Inscription Publique & Validation Administrateur (Figure 4)', 'Chapitre 2'],
              ['Diagramme 05', 'Diagramme de Séquence — Ajout Sécurisé d’un Produit par le Vendeur (Figure 5)', 'Chapitre 2'],
              ['Diagramme 06', 'Diagramme de Séquence — Vente Comptoir ACID, Wave/OM & Alerte Seuil (Figure 6)', 'Chapitre 2'],
              ['Diagramme 07', 'Diagramme d’Activités UML — Processus Métier Vente, Stock & Réappro (Figure 7)', 'Chapitre 2'],
              ['Diagramme 08', 'Diagramme d’États-Transitions UML — Cycle de Vie d’un Bon de Commande (Figure 8)', 'Chapitre 2'],
              ['Diagramme 09', 'Architecture Logicielle 3-Tiers & Chaîne de Sécurité RBAC (Figure 9)', 'Chapitre 3'],
              ['Diagramme 10', 'Diagramme de Composants UML — Architecture Modulaire Full-Stack (Figure 10)', 'Chapitre 3'],
              ['Diagramme 11', 'Diagramme de Packages UML — Structuration Frontend & Backend (Figure 11)', 'Chapitre 3'],
              ['Diagramme 12', 'Diagramme de Classes UML Conceptuel Complet — 11 Entités Métiers (Figure 12)', 'Chapitre 3'],
              ['Diagramme 13', 'Diagramme d’Objets UML — Instance Concrète de Vente & Alerte Active (Figure 13)', 'Chapitre 3'],
              ['Diagramme 14', 'Diagramme de Déploiement Physique & Cloud Unifié Node 22 / Docker (Figure 14)', 'Chapitre 3'],
            ],
            [18, 62, 20],
            '14532D'
          ),

          pageBreak(),

          // ───────────────────────────────────────────────────────────────────
          // INTRODUCTION GÉNÉRALE
          // ───────────────────────────────────────────────────────────────────
          h1('Introduction'),
          h2('1. Contexte du projet'),
          p('Capitale économique et carrefour commercial de la région naturelle de Casamance, la ville de Ziguinchor connaît depuis plusieurs années une dynamique soutenue d’urbanisation et de modernisation des infrastructures immobilières et routières. Au cœur de cet écosystème, les quincailleries générales et distributeurs de matériaux de construction jouent un rôle névralgique en approvisionnant quotidiennement les artisans, maçons, plombiers, électriciens, entreprises de BTP et particuliers.'),
          p('Dans la pratique locale, une quincaillerie de taille moyenne ou grande s’appuie sur plusieurs lieux physiques complémentaires : un magasin principal de vente au comptoir situé en zone commerciale dense (comme le quartier Escale ou Boucotte) et un ou plusieurs dépôts de stockage massif en périphérie (zones de Boutout ou du marché Tilène). Toutefois, la gestion des entrées, des ventes comptoir, des transferts inter-sites et des réapprovisionnements fournisseurs demeure encore très souvent assurée sur des carnets manuscrits ou des tableurs non reliés entre eux.'),

          h2('2. Problématique technique'),
          p('Ce fonctionnement fragmenté engendre des dysfonctionnements opérationnels et techniques critiques : écarts récurrents entre le stock théorique et le stock physique réel, ruptures soudaines sur des articles à forte rotation (ciment SOCOCIM 50 kg, tuyaux PVC pression, fers à béton), pertes financières liées au dépassement des dates de péremption (peintures, colles, adjuvants chimiques), lenteur d’encaissement au comptoir et absence totale de séparation des droits d’accès informatiques entre employés, livreurs, fournisseurs et clients.'),
          p('Dès lors, la problématique technique centrale à laquelle répond ce projet s’énonce comme suit : « Comment concevoir, sécuriser et déployer une application web Full-Stack multi-dépôts offrant à chaque acteur métier sa propre interface dédiée, tout en garantissant la cohérence transactionnelle temps réel des stocks, l’ajout fluide de nouveaux articles, la détection proactive des alertes et la prise en charge des règlements mobiles locaux ? »', true),

          h2('3. Objectif du rapport'),
          p('L’objectif du présent rapport est de démontrer comment nous avons appliqué de bout en bout les bonnes pratiques du Génie Logiciel pour transformer ce besoin métier réel en une solution logicielle industrielle, testée et déployable sur le Cloud : recueil structuré des exigences, modélisation UML exhaustive (cas d’utilisation, séquences, activités, états-transitions, composants, packages, classes, objets et déploiement), architecture découplée fortement typée en TypeScript, contrôle d’accès RBAC à six profils distincts, validation automatisée par tests unitaires et d’intégration (Vitest / Supertest) et déploiement Cloud unifié.'),

          h2('4. Annonce du plan'),
          p('Conformément au canevas académique du Département Informatique de l’UASZ, ce mémoire s’articule autour de quatre axes majeurs complétés par une conclusion générale :'),
          bullet('présente l’environnement d’ingénierie, la méthodologie Agile Scrum/Kanban, les exigences d’assurance qualité, la justification des choix techniques et la répartition des tâches au sein du binôme.', '(1) Environnement et gestion de projet :'),
          bullet('expose le cahier des charges issu du recueil terrain, les besoins fonctionnels et non fonctionnels, les User Stories, les contraintes ainsi que les diagrammes UML d’analyse.', '(2) Méthodes et spécification des besoins :'),
          bullet('détaille l’architecture logicielle, les patrons de conception (Design Patterns), les cinq diagrammes UML de conception Génie Logiciel, les algorithmes transactionnels et la gestion des exceptions.', '(3) Réalisation (conception et implémentation) :'),
          bullet('présente visuellement la totalité des 26 interfaces réelles de l’application en grand format avec des explications détaillées, ainsi que les résultats complets des tests unitaires, d’intégration et fonctionnels.', '(4) Résultats et validation fonctionnelle :'),

          pageBreak(),

          // ───────────────────────────────────────────────────────────────────
          // CHAPITRE 1 : GESTION DE PROJET ET APPROCHE MÉTHODOLOGIQUE
          // ───────────────────────────────────────────────────────────────────
          h1('1. Gestion de projet et approche méthodologique'),
          h2('1.1 Contexte technique du projet en Génie Logiciel'),
          p('Contrairement à un simple site vitrine, un système de gestion des stocks et d’encaissement multi-dépôts constitue une application critique au sens du Génie Logiciel : la moindre erreur de concurrence lors de deux ventes simultanées, une faille d’autorisation entre profils ou une absence de validation des saisies corrompt immédiatement la comptabilité et la valorisation financière de l’entreprise. Le projet exigeait donc une ingénierie rigoureuse fondée sur la séparation des préoccupations, l’intégrité référentielle et l’automatisation des vérifications.'),

          h2('1.2 Méthodologie Agile (Scrum / Kanban), rituels et gestion du backlog'),
          p('Afin de livrer incrémentalement une plateforme fonctionnelle tout en intégrant rapidement les retours d’encadrement de M. NIANG, nous avons adopté une approche hybride Agile combinant le cadre Scrum (découpage temporel en 4 Sprints de deux semaines) et un tableau Kanban (colonnes À faire, En cours, En revue/test, Terminé) pour fluidifier le flux quotidien des tâches.'),
          bullet('au début de chaque quinzaine pour sélectionner et estimer les User Stories prioritaires du Product Backlog.', 'Sprint Planning :'),
          bullet('synchronisation courte entre les deux membres du binôme sur l’avancement Frontend/Backend et la levée des blocages d’intégration API.', 'Point de synchronisation régulier (Stand-up) :'),
          bullet('démonstration exécutable en fin de sprint (validation des interfaces par rôle, refonte ergonomique du Centre des Alertes, ajout de produit par le Vendeur) suivie d’ajustements immédiats.', 'Sprint Review & Rétrospective :'),

          ...diagramCard({
            num: '01',
            title: 'Planification Agile Scrum & Flux Kanban en 4 Sprints (8 Semaines)',
            fileName: 'uasz_diag_01_scrum_kanban.png',
            caption: 'Figure 1 : Diagramme de planification Agile Scrum et progression incrémentale des 4 Sprints.',
            goal: 'Visualiser le découpage temporel et incrémental du projet en quatre itérations cohérentes de deux semaines chacune.',
            readingDesc: 'La chaîne séquentielle montre l’évolution maîtrisée : Sprint 1 (enquête à Ziguinchor, cahier des charges, modélisation UML & Prisma), Sprint 2 (API Express, authentification JWT, RBAC 6 rôles & multi-dépôts), Sprint 3 (caisse Vendeur ACID, ajout produit Vendeur, Centre des Alertes & Wave/OM) et Sprint 4 (6 interfaces dédiées, 26 tests Vitest & Cloud unifié).',
            implDesc: 'Chaque fin de sprint a donné lieu à un incrément fonctionnel testé sur Git et présenté lors des séances de suivi avec M. NIANG.',
            imgW: 668,
            imgH: 236,
          }),

          styledTable(
            ['Sprint', 'Durée', 'Objectifs du Backlog & Livrables validés', 'Statut'],
            [
              ['Sprint 1', 'Semaines 1–2', 'Enquête terrain à Ziguinchor, rédaction du cahier des charges, modélisation UML complète et schéma Prisma.', 'Validé'],
              ['Sprint 2', 'Semaines 3–4', 'Développement API Express, authentification JWT/Bcrypt, RBAC 6 rôles, gestion multi-dépôts et catalogue.', 'Validé'],
              ['Sprint 3', 'Semaines 5–6', 'Caisse Vendeur ACID, permission d’ajout produit Vendeur, paiement Wave/OM, refonte premium du Centre des Alertes.', 'Validé'],
              ['Sprint 4', 'Semaines 7–8', 'Séparation complète des 6 interfaces métiers, suite de 26 tests Vitest/Supertest et déploiement Cloud unifié.', 'Validé'],
            ],
            [14, 16, 56, 14]
          ),

          h2('1.3 Qualité exigée : couverture de tests, dette technique et normes de codage'),
          bullet('Une suite automatisée de 26 tests (unitaires et d’intégration HTTP via Vitest et Supertest) couvre 100 % des services critiques : authentification JWT, création et protection RBAC des produits (incluant l’autorisation du Vendeur et le rejet des clients), mouvements d’entrée/sortie, moteur d’alertes et passerelle Wave.', 'Couverture de tests automatisés :'),
          bullet('Adoption stricte de TypeScript de bout en bout, éliminant les erreurs de typage implicites. Factorisation des appels HTTP dans un module centralisé doté d’intercepteurs automatiques de rafraîchissement de jeton (Refresh Token) et factorisation des grilles CSS responsives.', 'Maîtrise de la dette technique :'),
          bullet('Validation systématique des entrées par schémas déclaratifs Zod côté serveur et React Hook Form côté client, nommage explicite camelCase/PascalCase, documentation OpenAPI 3.0 (Swagger) synchronisée et historique Git structuré par commits atomiques conventionnels.', 'Normes de codage et traçabilité :'),

          h2('1.4 Justification des choix technologiques'),
          styledTable(
            ['Couche / Besoin', 'Technologie retenue', 'Alternatives étudiées', 'Justification technique du choix'],
            [
              ['Frontend SPA', 'React 18 + TypeScript + Vite 5', 'Angular, Vue.js, rendu serveur classique', 'Écosystème modulaire riche, compilation ultra-rapide par Vite, gestion optimale du cache asynchrone via TanStack Query v5 et composants réutilisables par rôle.'],
              ['Backend API', 'Node.js + Express + TypeScript', 'Spring Boot (Java), Django (Python)', 'Unification complète du langage TypeScript entre client et serveur, légèreté mémoire, rapidité sur les E/S JSON et compatibilité native Serverless Cloud.'],
              ['Accès Données', 'Prisma ORM (SQLite 3 / PostgreSQL)', 'Requêtes SQL brutes, TypeORM', 'Génération automatique d’un client fortement typé, support natif des transactions ACID ($transaction) et bascule transparente de SQLite vers PostgreSQL.'],
              ['Tests & Qualité', 'Vitest + Supertest + Zod', 'Jest manuel, tests manuels seuls', 'Exécution native TypeScript ultra-rapide (< 2 s pour 26 tests) et simulation fidèle des requêtes HTTP Express sans effet de bord.'],
              ['Déploiement', 'Cloud Unifié Vercel Node 22 & Docker', 'Tunnel local temporaire', 'Disponibilité permanente en HTTPS sans dépendance au poste développeur, combinant distribution CDN et API Serverless unifiée.'],
            ],
            [16, 23, 21, 40]
          ),

          h2('1.5 Répartition des rôles au sein du binôme'),
          p('Le travail a été réparti de manière complémentaire et collaborative entre les deux étudiantes du groupe, avec revues de code croisées systématiques avant intégration sur la branche principale :'),
          styledTable(
            ['Étudiante & Matricule', 'Responsabilités principales et modules réalisés'],
            [
              [
                'Mame Diarra NDIAYE\nMatricule : 202300449',
                'Architecture Backend Node.js/Express, modélisation relationnelle Prisma ORM, authentification JWT/Refresh et hachage Bcrypt, middlewares RBAC des 6 rôles (incluant les permissions Vendeur sur le catalogue), transactions ACID des mouvements/ventes et transferts inter-dépôts, service proactif d’alertes, documentation Swagger OpenAPI 3.0 et tests d’intégration Supertest.',
              ],
              [
                'Mame Faty DIOP\nMatricule : 202101544',
                'Architecture Frontend React 18/TypeScript, conception des 6 interfaces métiers distinctes (barres latérales, en-têtes et tableaux de bord adaptés par profil), refonte ergonomique haute couture du Centre des Alertes, formulaires réactifs d’ajout de produits et de caisse comptoir, intégration Wave/Orange Money et QR Codes, design responsive multi-écrans et tests unitaires/fonctionnels.',
              ],
            ],
            [28, 72]
          ),

          pageBreak(),

          // ───────────────────────────────────────────────────────────────────
          // CHAPITRE 2 : SPÉCIFICATION ET ANALYSE DES BESOINS
          // ───────────────────────────────────────────────────────────────────
          h1('2. Spécification et Analyse des besoins (Cahier des charges)'),
          h2('2.1 Recueil des besoins (enquêtes, interviews et réunions)'),
          p('La phase d’ingénierie des exigences s’est appuyée sur trois démarches complémentaires réalisées à Ziguinchor et au sein du Département Informatique de l’UASZ :'),
          bullet('Observation directe des flux de vente au comptoir, de facturation et de pointage des livraisons dans plusieurs quincailleries des quartiers Escale, Tilène et Boutout.', '1. Enquêtes d’observation terrain :'),
          bullet('Entretiens semi-directifs menés auprès de gérants (besoin de vision financière et de validation des comptes), de magasiniers (suivi des seuils critiques et transferts entre dépôts) et de vendeurs comptoir (besoin d’encaisser rapidement ET de pouvoir enregistrer immédiatement un nouvel article arrivant au rayon sans attendre l’administrateur).', '2. Interviews des acteurs métiers :'),
          bullet('Séances d’alignement méthodologique et fonctionnel avec M. NIANG ayant conduit à l’adoption d’interfaces strictement différenciées par profil et à une refonte ergonomique complète du Centre des Alertes.', '3. Réunions de cadrage pédagogique :'),

          h2('2.2 Identification des acteurs et matrice fonctionnelle (6 profils distincts)'),
          p('L’analyse du domaine a conduit à identifier six acteurs métiers disposant chacun d’une interface dédiée, d’une barre de navigation propre et de droits strictement contrôlés :'),
          styledTable(
            ['Capacité fonctionnelle', 'ADMIN', 'GEST. STOCK', 'VENDEUR', 'GEST. CMD', 'FOURNISSEUR', 'CLIENT BTP'],
            [
              ['Supervision globale, rapports financiers & paramètres', 'Oui', 'Stocks/Inv.', 'Non', 'Non', 'Non', 'Non'],
              ['Gérer les utilisateurs & approuver les inscriptions', 'Oui', 'Non', 'Non', 'Non', 'Non', 'Non'],
              ['Ajouter & modifier des produits au catalogue', 'Oui', 'Oui', 'Oui', 'Non', 'Non', 'Non'],
              ['Supprimer / désactiver définitivement un produit', 'Oui', 'Non', 'Non', 'Non', 'Non', 'Non'],
              ['Enregistrer ventes caisse & éditer reçus comptoir', 'Oui', 'Non', 'Oui', 'Non', 'Non', 'Non'],
              ['Entrées, sorties, ajustements & transferts dépôts', 'Oui', 'Oui', 'Consultation', 'Non', 'Non', 'Non'],
              ['Configurer & acquitter le Centre des Alertes', 'Oui', 'Oui', 'Non', 'Consultation', 'Ses ruptures', 'Non'],
              ['Piloter les bons de commande fournisseurs', 'Oui', 'Oui', 'Non', 'Oui', 'Commandes reçues', 'Non'],
              ['Acheter en boutique & régler par Wave / Orange Money', 'Oui', 'Non', 'Encaissement', 'Encaissement', 'Suivi paiements', 'Oui'],
              ['Publier / traiter les avis clients et litiges', 'Modération', 'Non', 'Réponse client', 'Litiges CMD', 'Suivi litiges', 'Dépôt avis/litige'],
            ],
            [34, 11, 11, 11, 11, 11, 11]
          ),

          h2('2.3 Spécification des besoins fonctionnels'),
          bullet('Inscription publique avec mise en attente obligatoire (actif = false), authentification JWT + Refresh Token, déconnexion sécurisée et adaptation dynamique complète de l’interface (menus, couleurs, avatar et routes protégées) selon le profil connecté.', 'BF1 — Authentification et personnalisation par rôle :'),
          bullet('Création, modification, catégorisation par familles/sous-familles, téléversement photographique et génération de codes-barres EAN/QR Code par l’Administrateur, le Gestionnaire de Stock ainsi que le Vendeur Comptoir.', 'BF2 — Gestion collaborative du catalogue quincaillerie :'),
          bullet('Suivi précis des quantités par site (Magasin Principal Escale, Entrepôt Central Boutout, Magasin Marché Tilène), enregistrement des réceptions, sorties, régularisations d’inventaire et transferts inter-dépôts atomiques.', 'BF3 — Gestion des stocks multi-dépôts et mouvements :'),
          bullet('Interface d’encaissement rapide permettant au Vendeur de vérifier la disponibilité réelle, d’enregistrer les ventes (Espèces, Wave, Orange Money), de décrémenter instantanément le stock et d’imprimer le reçu numéroté.', 'BF4 — Caisse comptoir et facturation immédiate :'),
          bullet('Surveillance en temps réel des ruptures, stocks faibles et dates de péremption proches (peintures, colles, huiles), paramétrage personnalisé des seuils et canaux (In-App, Email, SMS +221) et registre d’audit des résolutions.', 'BF5 — Centre des Alertes intelligent :'),
          bullet('Émission et suivi complet des bons de commande fournisseurs (Brouillon, En attente, Validé, Reçu, Soldé, Litige), portail partenaire fournisseur, boutique client en ligne et module complet de gestion des avis et litiges.', 'BF6 — Approvisionnements, paiements mobiles et litiges :'),

          h2('2.4 Spécification des besoins non fonctionnels et contraintes'),
          bullet('Temps de réponse API inférieur à 100 ms sur les opérations courantes de lecture et de caisse ; chargement initial rapide grâce au bundling Vite et à la mise en cache intelligente TanStack Query.', 'Performance :'),
          bullet('Mots de passe chiffrés via Bcrypt (10 tours de salage), jetons JWT signés, en-têtes HTTP durcis par Helmet, validation stricte des schémas par Zod et filtrage RBAC côté client ET côté serveur.', 'Sécurité :'),
          bullet('Architecture modulaire découplée permettant l’ajout de nouveaux dépôts, de nouveaux rôles ou la migration instantanée du moteur SQLite vers PostgreSQL sans réécriture métier.', 'Évolutivité (Scalabilité) :'),
          bullet('Code source 100 % typé en TypeScript, structuré en packages clairs, documenté sous OpenAPI 3.0 et couvert par des tests automatisés reproductibles.', 'Maintenabilité :'),
          bullet('Interface responsive sans espace perdu ni chevauchement de grilles, s’adaptant automatiquement aux grands moniteurs, ordinateurs portables (1280–1366 px), tablettes (1024 px) et smartphones (390–430 px).', 'Ergonomie multi-supports :'),

          h2('2.5 User Stories et critères d’acceptation'),
          styledTable(
            ['ID', 'Acteur', 'User Story (« En tant que..., je veux..., afin de... »)', 'Critères d’acceptation vérifiables'],
            [
              ['US-01', 'Administrateur', 'Valider manuellement toute nouvelle inscription afin de contrôler strictement l’accès au système.', 'Tout compte inscrit naît avec actif=false ; login refusé (HTTP 403) tant que l’Admin ne l’active pas.'],
              ['US-02', 'Vendeur Comptoir', 'Ajouter directement un nouveau produit au catalogue depuis mon espace afin de référencer sans délai un nouvel arrivage.', 'Bouton « + Nouveau Produit » actif chez le Vendeur ; POST /api/produits renvoie HTTP 201 et initialise les dépôts.'],
              ['US-03', 'Vendeur Comptoir', 'Enregistrer une vente comptoir (Espèces, Wave, OM) afin de déduire automatiquement le stock et remettre un reçu.', 'Transaction ACID exécutée ; rejet HTTP 400 si stock insuffisant ; édition immédiate du ticket REC-XXXX.'],
              ['US-04', 'Gestionnaire Stock', 'Transférer des matériaux entre Boutout et Escale afin d’éviter toute rupture au magasin principal.', 'Débit du dépôt source et crédit du dépôt cible dans la même transaction SQL ; traçabilité Mouvement.'],
              ['US-05', 'Admin / Gestionnaire', 'Visualiser et paramétrer les alertes de seuil et de péremption sur un Centre des Alertes clair et structuré.', 'Affichage temps réel des 4 KPIs, photos produits, barres de seuil, formulaire de règle et historique d’audit.'],
              ['US-06', 'Gest. Commandes', 'Suivre le cycle complet des bons de commande et régler les fournisseurs afin de sécuriser la chaîne d’approvisionnement.', 'Transitions d’états contrôlées, génération PDF du bon et passage automatique du stock en réception.'],
              ['US-07', 'Fournisseur / Client', 'Accéder uniquement à mon portail dédié (produits fournis ou boutique d’achat Wave/OM) sans voir les menus internes.', 'Barre latérale dédiée (4 rubriques), routes internes protégées par ProtectedRoute et middleware RBAC.'],
            ],
            [9, 17, 38, 36]
          ),

          pageBreak(),

          h2('2.6 Modélisation UML d’Analyse (Cas d’utilisation, Séquences, Activités, États-Transitions)'),
          p('Conformément au canevas du Département Informatique de l’UASZ, nous présentons ci-dessous l’ensemble des sept diagrammes UML d’analyse en grand format haute lisibilité, accompagnés chacun d’une fiche d’explication détaillée.'),

          ...diagramCard({
            num: '02',
            title: 'Diagramme Global des Cas d’Utilisation UML (6 Acteurs & RBAC)',
            fileName: 'uasz_diag_02_cas_utilisation_global.png',
            caption: 'Figure 2 : Diagramme Global des Cas d’Utilisation UML (les 6 acteurs métiers de StockPro Ziguinchor).',
            goal: 'Cartographier l’ensemble des fonctionnalités de la plateforme et illustrer le cloisonnement des droits entre les six acteurs.',
            readingDesc: 'À gauche figurent les 6 acteurs métiers (Administrateur, Gestionnaire Stock, Vendeur Comptoir, Gestionnaire Commandes, Fournisseur B2B, Client BTP). Les associations pleines relient chaque rôle à ses seuls cas autorisés ; la relation <<include>> formalise le passage par le module de paiement (Wave, Orange Money, Espèces) lors des ventes et commandes.',
            implDesc: 'Traduit dans le code par ProtectedRoute (App.tsx) côté client et le middleware requireRole(...) côté API Express.',
            imgW: 668,
            imgH: 464,
          }),

          pageBreak(),

          ...diagramCard({
            num: '03',
            title: 'Diagramme de Cas d’Utilisation Détaillé — Espace Vendeur Comptoir',
            fileName: 'uasz_diag_03_uc_vendeur_detail.png',
            caption: 'Figure 3 : Zoom sur le périmètre fonctionnel dédié au Vendeur Comptoir (Caisse & Ajout Produit).',
            goal: 'Mettre en évidence de manière lisible et détaillée les prérogatives exactes accordées au profil VENDEUR.',
            readingDesc: 'Le Vendeur Comptoir (vendeur@stockpro.sn) peut consulter la disponibilité multi-dépôts, ajouter directement un nouveau produit au catalogue, modifier une fiche/photo, générer une étiquette QR rayon, enregistrer une vente comptoir (incluant l’encaissement Wave/OM/Espèces et l’édition du reçu REC-XXXX) et répondre aux avis clients, sans jamais pouvoir supprimer un produit ni accéder à l’administration.',
            implDesc: 'Implémenté via canAddProduct dans useAuth.tsx et l’ouverture de POST / PUT /api/produits au rôle VENDEUR.',
            imgW: 668,
            imgH: 328,
          }),

          pageBreak(),

          ...diagramCard({
            num: '04',
            title: 'Diagramme de Séquence UML — Inscription & Validation Administrateur',
            fileName: 'uasz_diag_04_seq_inscription_admin.png',
            caption: 'Figure 4 : Diagramme de Séquence — Protocole d’enrôlement sécurisé et activation par l’Administrateur.',
            goal: 'Démontrer comment la plateforme empêche toute intrusion non autorisée malgré l’existence d’un formulaire public d’inscription.',
            readingDesc: 'Lorsqu’un candidat soumet son inscription sur /login (étapes 1–2), l’API chiffre son mot de passe avec Bcrypt (10 tours) et insère l’utilisateur avec actif = false (étape 3). Toute tentative de connexion avant approbation renvoie HTTP 403. Ce n’est qu’après l’appel PUT /api/utilisateurs/:id par l’Administrateur (étape 6) que le compte devient opérationnel.',
            implDesc: 'Garanti par le contrôle strict if (!user.actif) return res.status(403) dans routes/auth.ts (validé par test d’intégration Vitest).',
            imgW: 668,
            imgH: 385,
          }),

          pageBreak(),

          ...diagramCard({
            num: '05',
            title: 'Diagramme de Séquence UML — Ajout d’un Produit par le Vendeur',
            fileName: 'uasz_diag_05_seq_ajout_produit_vendeur.png',
            caption: 'Figure 5 : Diagramme de Séquence — Création sécurisée d’un nouvel article par le Vendeur Comptoir.',
            goal: 'Détailler les échanges chronologiques entre le navigateur, les gardes de sécurité et la base Prisma lors de l’ajout d’un produit.',
            readingDesc: 'Le Vendeur clique sur « + Nouveau Produit » et soumet le formulaire (étapes 1–2). Le garde JWT/RBAC vérifie l’appartenance à [ADMIN, GESTIONNAIRE, VENDEUR] : un client USER reçoit immédiatement HTTP 403 (fragment alt), tandis que la requête du Vendeur est validée par Zod, dotée d’un code EAN 604 unique, insérée dans Produit et initialisée dans StockDepot sur les 3 dépôts (étapes 5–11).',
            implDesc: 'Testé automatiquement dans backend/tests/integration/produits.test.ts (retour HTTP 201 pour VENDEUR et HTTP 403 pour USER).',
            imgW: 668,
            imgH: 400,
          }),

          pageBreak(),

          ...diagramCard({
            num: '06',
            title: 'Diagramme de Séquence UML — Vente Comptoir ACID & Alerte Seuil',
            fileName: 'uasz_diag_06_seq_vente_caisse.png',
            caption: 'Figure 6 : Diagramme de Séquence — Déduction atomique du stock en caisse et détection proactive de seuil.',
            goal: 'Illustrer le mécanisme transactionnel garantissant zéro écart de stock et zéro stock négatif lors des ventes comptoir.',
            readingDesc: 'À réception de la vente (étapes 1–4), le contrôleur compare la quantité demandée au solde réel du dépôt. Si le stock est insuffisant, la vente est refusée (HTTP 400). Sinon, un bloc prisma.$transaction exécute de façon indivisible la décrémentation de StockDepot et l’insertion du Mouvement SORTIE (étapes 7–9), puis AlerteService crée une alerte critique si le nouveau solde franchit stockMin (étapes 10–13).',
            implDesc: 'Implémenté dans backend/src/routes/mouvements.ts et backend/src/services/alerteService.ts.',
            imgW: 668,
            imgH: 422,
          }),

          pageBreak(),

          ...diagramCard({
            num: '07',
            title: 'Diagramme d’Activités UML — Processus Métier Vente, Stock & Alerte',
            fileName: 'uasz_diag_07_activites_metier.png',
            caption: 'Figure 7 : Diagramme d’Activités UML modélisant le workflow opérationnel complet au comptoir.',
            goal: 'Représenter l’enchaînement logique des actions humaines et système ainsi que les trois losanges de décision métier.',
            readingDesc: 'Le flux part de l’accueil du client au comptoir : (1) si l’article est nouveau, le vendeur crée sa fiche ; (2) le système vérifie la suffisance du stock (rejet immédiat en cas de rupture, ou encaissement Wave/OM/Espèces en cas de disponibilité) ; (3) après édition du reçu officiel, un test de seuil déclenche automatiquement une alerte de réapprovisionnement si nécessaire.',
            implDesc: 'Orchestre de bout en bout les modules Produits, Ventes/Caisse, Mouvements et Centre des Alertes.',
            imgW: 515,
            imgH: 462,
          }),

          pageBreak(),

          ...diagramCard({
            num: '08',
            title: 'Diagramme d’États-Transitions UML — Cycle de Vie d’un Bon de Commande',
            fileName: 'uasz_diag_08_etats_transitions.png',
            caption: 'Figure 8 : Diagramme d’États-Transitions UML d’un Bon de Commande fournisseur.',
            goal: 'Formaliser tous les états légaux d’une commande d’approvisionnement et les événements déclenchant chaque transition.',
            readingDesc: 'Créé à l’état BROUILLON, le bon passe à EN_ATTENTE lors de sa soumission (ou ANNULE en cas d’abandon), puis VALIDE après approbation, EN_PREPARATION côté fournisseur, et RECU à la livraison physique (déclenchant l’entrée automatique en stock). Enfin, le règlement Wave/OM le fait passer à SOLDE, avec prise en charge d’un état LITIGE en cas d’écart constaté.',
            implDesc: 'Modélisé par l’énumération StatutCommande dans schema.prisma et contrôlé dans routes/commandes.ts.',
            imgW: 668,
            imgH: 252,
          }),

          pageBreak(),

          // ───────────────────────────────────────────────────────────────────
          // CHAPITRE 3 : CONCEPTION DU SYSTÈME — GÉNIE LOGICIEL
          // ───────────────────────────────────────────────────────────────────
          h1('3. Conception du système (Génie Logiciel)'),
          h2('3.1 Architecture logicielle 3-Tiers et patrons de conception (Design Patterns)'),
          p('Pour répondre aux critères de modularité, de testabilité et de portabilité Cloud, StockPro Ziguinchor adopte une architecture 3-Tiers structurée en couches strictes et s’appuie sur cinq patrons de conception éprouvés du Génie Logiciel :'),
          bullet('Séparation nette entre la présentation (composants React), le routage/contrôle HTTP (routes Express), la logique métier (services d’alertes, Wave, PDF) et l’accès aux données (Prisma ORM).', '1. Architecture en Couches (Layered / MVC REST) :'),
          bullet('Chaque requête entrante traverse séquentiellement les maillons Helmet -> CORS -> authenticateJWT -> requireRole(...) -> Validation Zod -> Contrôleur -> errorHandler global.', '2. Chaîne de Responsabilité (Middleware Chain of Responsibility) :'),
          bullet('Instanciation unique partagée du client de connexion Prisma (globalThis.prismaGlobal) évitant la saturation des descripteurs SQLite/PostgreSQL lors des rechargements ou appels Serverless.', '3. Patron Singleton (PrismaClient Instance) :'),
          bullet('Encapsulation interchangeable des modes de règlement (Wave, Orange Money, Espèces) et des canaux de diffusion d’alertes (In-App, Email SMTP, SMS +221).', '4. Patron Stratégie (Strategy Pattern) :'),
          bullet('Distribution réactive de l’état d’authentification et des permissions métiers à travers toute l’arborescence React sans couplage fort entre composants.', '5. Context Provider & Custom Hooks (useAuth, useAlerts) :'),

          ...diagramCard({
            num: '09',
            title: 'Architecture Logicielle 3-Tiers & Chaîne de Sécurité RBAC',
            fileName: 'uasz_diag_09_architecture_3tiers.png',
            caption: 'Figure 9 : Diagramme d’Architecture Logicielle 3-Tiers (Présentation React, Métier Express, Persistance Prisma).',
            goal: 'Synthétiser le découpage en trois tiers indépendants et le pipeline de filtrage de sécurité traversé par chaque requête.',
            readingDesc: 'Le Tier 1 (SPA React 18 + TypeScript) dialogue en HTTPS/JSON avec le Tier 2 où chaque appel franchit successivement Helmet, CORS, vérification JWT, contrôle RBAC des 6 rôles et validation Zod avant d’atteindre les services métiers, lesquels sollicitent le Tier 3 (Prisma ORM + SGBD relationnel SQLite/PostgreSQL).',
            implDesc: 'Garantit une défense en profondeur : même un appel HTTP forgé hors navigateur est bloqué par le Tier 2.',
            imgW: 668,
            imgH: 263,
          }),

          pageBreak(),

          h2('3.2 Diagramme de Composants UML'),
          ...diagramCard({
            num: '10',
            title: 'Diagramme de Composants UML (Architecture Modulaire Full-Stack)',
            fileName: 'uasz_diag_10_composants.png',
            caption: 'Figure 10 : Diagramme de Composants UML détaillant l’assemblage Frontend, Backend et Persistance.',
            goal: 'Représenter les composants logiciels internes, leurs interfaces fournies/requises et leurs connecteurs techniques.',
            readingDesc: 'Côté client, AuthProvider, les 6 Dashboards spécialisés et le Centre des Alertes s’appuient sur le client Axios/TanStack Query. Côté serveur, le répartiteur de middlewares alimente les contrôleurs REST qui orchestrent AlerteService (Cron), WaveService/PDFKit/ExcelJS, Swagger OpenAPI 3.0 et le connecteur transactionnel Prisma ORM.',
            implDesc: 'Permet de faire évoluer ou remplacer un service (ex. passerelle SMS ou moteur PDF) sans impacter les autres composants.',
            imgW: 668,
            imgH: 418,
          }),

          pageBreak(),

          h2('3.3 Diagramme de Packages UML'),
          ...diagramCard({
            num: '11',
            title: 'Diagramme de Packages UML (Structuration Modulaire du Code Source)',
            fileName: 'uasz_diag_11_packages.png',
            caption: 'Figure 11 : Diagramme de Packages UML illustrant l’organisation des répertoires frontend/src et backend/src.',
            goal: 'Montrer l’organisation logique des dossiers du dépôt Git et le respect des dépendances unidirectionnelles propres.',
            readingDesc: 'Le package frontend/src isole clairement pages/, components/, hooks/ et services/, tandis que backend/src sépare routes/, middlewares/, services/, config/prisma/ et tests/ (26 tests Vitest). Le couplage entre les deux sous-systèmes s’effectue exclusivement par contrat HTTP REST (/api/*).',
            implDesc: 'Facilite la maintenance en binôme et l’exécution indépendante des tests unitaires et d’intégration.',
            imgW: 668,
            imgH: 350,
          }),

          pageBreak(),

          h2('3.4 Diagramme de Classes UML et Modèle Logique de Données (MLD)'),
          ...diagramCard({
            num: '12',
            title: 'Diagramme de Classes UML Conceptuel Complet (11 Entités Métiers)',
            fileName: 'uasz_diag_12_classes.png',
            caption: 'Figure 12 : Diagramme de Classes UML conceptuel de la base de données StockPro Ziguinchor.',
            goal: 'Formaliser la structure statique orientée objet des données persistantes, leurs types et leurs multiplicités.',
            readingDesc: 'Articulé autour de la classe centrale Produit catégorisée par Famille (1..*), fournie par Fournisseur (1..*), surveillée par Alerte (1..*) et répartie dans les différents Depot via la classe-association StockDepot (quantite). User enregistre les Mouvement et traite les Litige, tandis que BonCommande agrège 1..* LigneCommande.',
            implDesc: 'Traduit fidèlement dans backend/prisma/schema.prisma avec intégrité référentielle et index d’unicité.',
            imgW: 668,
            imgH: 448,
          }),

          styledTable(
            ['Table Relationnelle', 'Clé Primaire (PK)', 'Clés Étrangères (FK)', 'Attributs métiers principaux & contraintes'],
            [
              ['User', 'id (CUID)', 'depotId -> Depot.id\nfournisseurId -> Fournisseur.id', 'prenom, nom, email (UNIQUE), telephone, passwordHash, role (6 valeurs), actif (Bool)'],
              ['Famille / SousFamille', 'id (CUID)', 'familleId -> Famille.id', 'nom (UNIQUE pour Famille), structuration hiérarchique du catalogue'],
              ['Produit', 'id (CUID)', 'familleId, sousFamilleId, fournisseurId', 'nom, codeBarres (UNIQUE), photo, prixAchat, prixVente, stockMin, datePeremption, actif'],
              ['Depot', 'id (CUID)', '—', 'nom (Magasin Escale, Entrepôt Boutout, Tilène), adresse'],
              ['StockDepot', 'id (CUID)', 'produitId -> Produit.id\ndepotId -> Depot.id', 'quantite (Int >= 0), contrainte UNIQUE composite (produitId, depotId)'],
              ['Mouvement', 'id (CUID)', 'produitId, depotId, userId', 'type (ENTREE, SORTIE, AJUSTEMENT, TRANSFERT), quantite, motif, createdAt'],
              ['Fournisseur', 'id (CUID)', '—', 'nom, contact, email, telephone (+221), adresse'],
              ['BonCommande', 'id (CUID)', 'fournisseurId -> Fournisseur.id', 'numero (UNIQUE), statut, montantTotal, notes, createdAt'],
              ['LigneCommande', 'id (CUID)', 'commandeId -> BonCommande.id\nproduitId -> Produit.id', 'quantite, prixUnitaire, sousTotal'],
              ['Paiement', 'id (CUID)', 'commandeId -> BonCommande.id', 'methode (WAVE, ORANGE_MONEY, ESPECES), statut, transactionRef, telephone'],
              ['Alerte / Historique', 'id (CUID)', 'produitId -> Produit.id', 'type (STOCK_MIN, PEREMPTION), seuil, joursAvant, notifEmail, notifSMS, active'],
              ['AvisClient / Litige', 'id (CUID)', 'produitId, userId', 'note (1-5), commentaire, reponseVendeur / reference, priorite, statut, solution'],
            ],
            [18, 15, 25, 42]
          ),

          pageBreak(),

          h2('3.5 Diagramme d’Objets UML'),
          ...diagramCard({
            num: '13',
            title: 'Diagramme d’Objets UML — Instance Concrète de Vente & Alerte à Ziguinchor',
            fileName: 'uasz_diag_13_objets.png',
            caption: 'Figure 13 : Diagramme d’Objets UML illustrant l’état réel des instances après une vente comptoir.',
            goal: 'Illustrer par un exemple concret du terrain casamançais comment les instances des classes interagissent à l’exécution.',
            readingDesc: 'L’objet vendeur1 (Ousmane Fall, role = VENDEUR) enregistre l’objet mouv88 (SORTIE de 8 sacs payée par Wave) sur l’objet prodCiment (Ciment SOCOCIM 50 kg, stockMin = 20). Le stock localisé au Magasin Escale (sdEscale) passe alors à quantite = 12, ce qui instancie immédiatement alerteCim (RUPTURE_IMMINENTE, active = true).',
            implDesc: 'Correspond exactement aux données réelles observables sur le Tableau de Bord et le Centre des Alertes de l’application.',
            imgW: 668,
            imgH: 263,
          }),

          pageBreak(),

          h2('3.6 Diagramme de Déploiement Physique et Cloud Unifié'),
          ...diagramCard({
            num: '14',
            title: 'Diagramme de Déploiement UML — Architecture Cloud Full-Stack Unifiée',
            fileName: 'uasz_diag_14_deploiement.png',
            caption: 'Figure 14 : Diagramme de Déploiement UML (Terminaux Ziguinchor, Cloud Node 22 / Docker & Opérateurs +221).',
            goal: 'Décrire la topologie matérielle et Cloud de production éliminant toute dépendance à un poste local.',
            readingDesc: 'Les trois catégories de terminaux clients (poste Direction, terminal Caisse Vendeur avec douchette EAN et smartphones 4G/Wi-Fi des clients/fournisseurs) accèdent en HTTPS TLS 1.3 au nœud Cloud unifié (Vercel Serverless Node 22 / conteneur Docker) hébergeant le bundle React CDN, l’API Express + Swagger et Prisma Linux, relié aux passerelles Wave, Orange Money et Email/SMS.',
            implDesc: 'Configuré dans le dépôt via Dockerfile, render.yaml et scripts/build-vercel-output.js (runtime nodejs22.x).',
            imgW: 668,
            imgH: 307,
          }),

          pageBreak(),

          // ───────────────────────────────────────────────────────────────────
          // CHAPITRE 4 : IMPLÉMENTATION ET TEST FONCTIONNEL
          // ───────────────────────────────────────────────────────────────────
          h1('4. Implémentation et test fonctionnel'),
          h2('4.1 Outils et technologies utilisés'),
          styledTable(
            ['Catégorie', 'Outils et versions mises en œuvre', 'Rôle précis dans la réalisation'],
            [
              ['Environnement & Versioning', 'VS Code / JetBrains IDE, Git, GitHub, Docker Compose', 'Développement TypeScript, gestion de branches et conteneurisation multi-services.'],
              ['Technologies Frontend', 'React 18.2, TypeScript 5.3, Vite 5.4, TanStack Query v5, Recharts, Lucide React', 'Construction des 6 interfaces par rôle, graphiques analytiques, icônes vectorielles cohérentes et cache réactif.'],
              ['Technologies Backend', 'Node.js 22/24, Express 4.18, Prisma ORM 5.22, Zod, JWT, Bcryptjs, Multer', 'API REST sécurisée, contrôle RBAC, transactions SQLite/PostgreSQL et validation stricte des entrées.'],
              ['Édition & Documentation', 'PDFKit, ExcelJS, QRCode, Swagger UI Express (OpenAPI 3.0)', 'Génération des bons PDF, exports d’inventaire Excel, étiquettes QR et portail interactif /api-docs.'],
              ['Tests & Cloud', 'Vitest 1.6, Supertest, Esbuild, Vercel Build Output v3, Render Blueprint', 'Exécution des 26 tests unitaires/intégration et packaging Cloud Serverless unifié.'],
            ],
            [22, 34, 44]
          ),

          h2('4.2 Développement de la solution et description des algorithmes clés'),
          p('Deux algorithmes fondamentaux illustrent la robustesse métier implémentée côté serveur : (1) l’algorithme transactionnel de vente comptoir et de surveillance proactive des seuils, et (2) l’algorithme d’ajout collaboratif d’un nouveau produit avec initialisation automatique multi-dépôts ouvert aux rôles ADMIN, GESTIONNAIRE et VENDEUR.'),

          codeBox([
            '// Algorithme 1 : Vente comptoir atomique & déclenchement proactif d’alerte',
            'FONCTION EnregistrerVenteComptoir(utilisateur, depotId, produitId, quantite, modePaiement) :',
            '  VERIFIER utilisateur.role DANS [ADMIN, VENDEUR]',
            '  EXECUTER DANS prisma.$transaction(TX) :',
            '    stock <- TX.stockDepot.findUnique(produitId, depotId)',
            '    SI stock == NULL OU stock.quantite < quantite ALORS',
            '      LEVER ErreurMetier(400, "Stock insuffisant dans le dépôt sélectionné") // Rollback auto',
            '    FIN SI',
            '    nouveauSolde <- stock.quantite - quantite',
            '    TX.stockDepot.update({ quantite: nouveauSolde })',
            '    recu <- "REC-" + DateCourante() + "-" + Aleatoire(4)',
            '    TX.mouvement.create({ type: "SORTIE", quantite, motif: "Vente " + modePaiement })',
            '    SI nouveauSolde <= produit.stockMin ALORS',
            '      AlerteService.declencherAlerteSeuil(TX, produit, nouveauSolde)',
            '    FIN SI',
            '  RETOURNER HTTP 201 { ticket: recu, stockRestant: nouveauSolde }',
          ]),

          p('De même, lors de la création d’un produit par l’Administrateur, le Gestionnaire ou le Vendeur, l’algorithme génère automatiquement un code-barres EAN-13 valide s’il n’est pas fourni, vérifie son unicité et prépare les entrées de stock initiales sur les dépôts actifs :'),

          codeBox([
            '// Algorithme 2 : Création sécurisée de produit (Admin, Gestionnaire & Vendeur)',
            'ROUTE POST /api/produits [authenticateJWT, requireRole("ADMIN", "GESTIONNAIRE", "VENDEUR")] :',
            '  donnees <- createProduitSchema.safeParse(req.body) // Validation Zod (prix > 0, nom requis)',
            '  SI NON donnees.success ALORS RETOURNER HTTP 400 (erreurs detaillees)',
            '  codeEAN <- donnees.codeBarres OU ("604" + Horodatage9Chiffres())',
            '  SI prisma.produit.findUnique({ codeBarres: codeEAN }) EXISTE ALORS RETOURNER HTTP 409',
            '  produit <- prisma.produit.create({ ...donnees, codeBarres: codeEAN })',
            '  POUR CHAQUE depot DANS prisma.depot.findMany() FAIRE :',
            '    prisma.stockDepot.upsert({ produitId: produit.id, depotId: depot.id, create: { quantite: 10 } })',
            '  FIN POUR',
            '  RETOURNER HTTP 201 { produit }',
          ]),

          h2('4.3 Gestion des exceptions et sécurité défensive'),
          bullet('Chaque route valide le corps et les paramètres HTTP via Zod. Toute donnée malformée (prix négatif, champ requis vide, email invalide) est interceptée avant l’accès base de données avec un code HTTP 400 explicite.', 'Validation préventive (HTTP 400) :'),
          bullet('En l’absence de jeton valide, le middleware authenticateJWT renvoie HTTP 401 ; si le rôle du jeton ne figure pas dans requireRole(...), une réponse HTTP 403 (« Accès refusé : privilèges insuffisants ») bloque immédiatement l’action.', 'Exceptions d’authentification et d’autorisation (HTTP 401 / 403) :'),
          bullet('Les doublons de codes-barres ou d’adresses email lèvent un statut HTTP 409 (Conflit), tandis qu’un middleware global errorHandler capture toute erreur imprévue côté serveur et qu’un composant React ErrorBoundary protège le rendu visuel côté client.', 'Gestion des conflits et résilience globale (HTTP 409 / 500) :'),

          pageBreak(),

          // ═══════════════════════════════════════════════════════════════════
          // 4.4 INTÉGRATION COMPLÈTE DES 26 CAPTURES HD DE L'APPLICATION
          // AVEC FICHES EXPLICATIVES CLAIRES, NETTES, DÉTAILLÉES & GRAND FORMAT
          // ═══════════════════════════════════════════════════════════════════
          h2('4.4 Présentation complète et explication détaillée des 26 interfaces de l’application'),
          p('Cette section présente de manière exhaustive l’intégralité des écrans, modules, modales et espaces métiers de « StockPro Ziguinchor » capturés en haute définition Retina 2x. Chaque capture grand format est suivie d’une fiche explicative structurée détaillant : (1) le profil métier concerné, (2) l’organisation visuelle de l’écran, (3) les actions fonctionnelles offertes, et (4) le fonctionnement technique en arrière-plan.'),

          // 1. LOGIN
          ...interfaceCard({
            num: '01',
            title: 'Portail d’Authentification, d’Inscription et Accès aux 6 Profils (/login)',
            fileName: 'uasz_hd_01_login.png',
            caption: 'Figure 13 : Portail d’entrée sécurisé (/login) — Connexion JWT, Inscription avec approbation Admin et sélection des 6 rôles.',
            role: 'Accessible à tous les utilisateurs (Administrateur, Gestionnaire de Stock, Vendeur Comptoir, Gestionnaire des Commandes, Fournisseur Partenaire et Client BTP) avant ouverture de session.',
            layoutDesc: 'Écran scindé en deux panneaux équilibrés : à gauche, la présentation identitaire de StockPro Ziguinchor mettant en valeur la gestion multi-dépôts et les paiements locaux ; à droite, la carte d’authentification comportant les onglets « Se connecter » et « Créer un compte / Demande d’accès », suivis des pastilles d’accès rapide de démonstration pour chacun des 6 profils.',
            actionsDesc: 'Saisie sécurisée de l’email et du mot de passe (avec bascule de visibilité), soumission d’une demande d’inscription en choisissant son profil souhaité, ou bascule instantanée vers un profil de démonstration pour inspection par le jury.',
            techDesc: 'Appelle POST /api/auth/login (vérification Bcryptjs + génération d’un Access Token JWT signé et d’un Refresh Token) et POST /api/auth/register qui crée obligatoirement le compte avec actif = false jusqu’à validation explicite par l’Administrateur.',
          }),

          pageBreak(),

          // 2. ADMIN DASHBOARD
          ...interfaceCard({
            num: '02',
            title: 'Tableau de Bord Exécutif — Espace Administrateur (Direction & Supervision)',
            fileName: 'uasz_hd_02_admin_dashboard.png',
            caption: 'Figure 14 : Interface dédiée Administrateur (Aminata Diallo — Charte Rose Poudré & 15 rubriques complètes).',
            role: 'Réservé exclusivement au rôle ADMIN (Gérant / Directeur de la quincaillerie) pour la supervision stratégique, commerciale, logistique et financière de l’ensemble des sites de Ziguinchor.',
            layoutDesc: 'Arbore la charte identitaire Rose Poudré (« Direction & Supervision ») avec la barre latérale complète de 15 rubriques à gauche, une barre supérieure de recherche globale et notifications (badge 5 alertes), une bannière d’accueil illustrée, 4 cartes KPIs majeures (248 produits, 216 disponibles, 8 ruptures, chiffre d’affaires mensuel de 2 843 500 FCFA), deux graphiques analytiques (courbe d’évolution CA et anneau de répartition par catégorie), une colonne droite d’alertes/activités en direct et le bloc Top 5 ventes.',
            actionsDesc: 'Création rapide d’un produit (« + Nouveau Produit »), filtrage temporel des courbes de revenus, consultation directe des produits en stock faible et navigation immédiate vers le Centre des Alertes ou le journal d’audit.',
            techDesc: 'Agrège en parallèle via TanStack Query les données temps réel issues de GET /api/produits, GET /api/alertes et GET /api/mouvements, avec rendu vectoriel fluide par Recharts et mise en page CSS Grid adaptative sans espace vide.',
          }),

          pageBreak(),

          // 3. ADMIN PRODUITS
          ...interfaceCard({
            num: '03',
            title: 'Catalogue Général des Matériaux — Vue Administrateur (/produits)',
            fileName: 'uasz_hd_03_admin_produits.png',
            caption: 'Figure 15 : Catalogue général vu par l’Administrateur avec contrôle complet (Création, QR Code, Modification et Suppression).',
            role: 'Utilisé par l’Administrateur pour administrer l’intégralité du référentiel d’articles de la quincaillerie (matériaux BTP, plomberie, électricité, peinture, outillage).',
            layoutDesc: 'Présente une barre d’outils supérieure avec recherche instantanée par désignation ou code-barres EAN, filtre par famille, sélecteur d’affichage Grille/Liste et bouton « + Nouveau Produit ». Le corps affiche des cartes produits haute lisibilité avec photographie réelle du matériau, badge d’état du stock, catégorie, seuil minimal et tarif public en FCFA.',
            actionsDesc: 'Contrairement aux autres rôles, l’Administrateur dispose sur chaque carte de la totalité des commandes : génération et impression d’étiquette QR Code (« QR »), édition complète (« Modifier ») et désactivation/suppression sécurisée (« Supprimer »).',
            techDesc: 'Interroge GET /api/produits avec jointures Prisma (famille, sousFamille, fournisseur, stocks par dépôt). L’action de suppression appelle DELETE /api/produits/:id protégée sur le serveur par requireRole("ADMIN").',
          }),

          pageBreak(),

          // 4. CENTRE DES ALERTES
          ...interfaceCard({
            num: '04',
            title: 'Centre des Alertes Intelligent Refondu (/alertes)',
            fileName: 'uasz_hd_04_centre_alertes.png',
            caption: 'Figure 16 : Centre des Alertes haute couture (4 KPIs, photos réelles, jauges de seuils, règles Email/SMS et audit).',
            role: 'Destiné à l’Administrateur, au Gestionnaire de Stock et (en lecture d’approvisionnement) au Gestionnaire des Commandes afin d’éliminer toute rupture imprévue et toute perte par péremption.',
            layoutDesc: 'Conçu selon une palette professionnelle douce et contrastée (Rose Poudré, Blanc Ivoire, Mauve Doux, Bleu Nuit #202747, Vert Doux), l’écran s’articule en 4 zones sans aucun espace perdu : en-tête avec fil d’Ariane, 4 cartes KPIs (5 Alertes actives, 2 Stocks faibles, 1 Rupture, 2 Péremptions proches), colonne principale gauche d’alertes illustrées avec photos réelles (Ciment SOCOCIM 50 kg, Tuyaux PVC 32 mm, Peinture vinyle 20 L) et barres de progression colorées, et colonne droite de configuration des règles automatiques.',
            actionsDesc: 'Filtrage par onglets (Toutes, Ruptures, Stock Faible, Péremptions), recherche instantanée, boutons directs « Voir produit », « Réappro » (ouvre la commande fournisseur) et « Acquitter », ainsi que création de règles personnalisées avec choix des canaux In-App, Email et SMS (+221).',
            techDesc: 'S’appuie sur AlerteService côté serveur (vérification automatique après chaque vente/mouvement et tâche planifiée node-cron) couplé aux routes GET/POST/PUT /api/alertes et à la table HistoriqueAlerte pour la traçabilité des incidents résolus.',
          }),

          pageBreak(),

          // 5. VENDEUR DASHBOARD
          ...interfaceCard({
            num: '05',
            title: 'Tableau de Bord Commercial & Caisse — Espace Vendeur Comptoir',
            fileName: 'uasz_hd_05_vendeur_dashboard.png',
            caption: 'Figure 17 : Interface dédiée Vendeur Comptoir (Ousmane Fall — Charte Émeraude, Caisse Rapide & Ajout de Produit).',
            role: 'Conçu spécifiquement pour le Vendeur au comptoir (vendeur@stockpro.sn) qui accueille les clients en magasin, vérifie les prix/stocks, encaisse les ventes et référence les nouveaux articles reçus au rayon.',
            layoutDesc: 'Dès la connexion du vendeur, toute l’application bascule sur la charte Verte Émeraude (« Espace Vendeur & Caisse ») avec monogramme « OF ». La barre latérale est épurée à 6 rubriques purement commerciales (les menus Utilisateurs, Paramètres, Rapports financiers ou Dépôts sont totalement absents). On y retrouve un bandeau d’actions prioritaires (« + Nouveau Produit » et « Nouvelle Vente / Caisse »), 4 cartes d’état caisse et la table de vérification rapide des disponibilités.',
            actionsDesc: 'Lancer une vente comptoir immédiate en un clic (« Vendre » sur n’importe quelle ligne), rechercher un produit par nom ou lecteur code-barres, ou cliquer sur « + Ajouter un Produit / + Nouveau Produit » pour enrichir le catalogue sans quitter son poste.',
            techDesc: 'Géré dynamiquement par le hook useAuth (canAddProduct = true pour ADMIN, GESTIONNAIRE et VENDEUR) et le composant VendeurDashboard isolant strictement le périmètre fonctionnel du vendeur.',
          }),

          pageBreak(),

          // 6. VENDEUR PRODUITS
          ...interfaceCard({
            num: '06',
            title: 'Catalogue Produits & Rayons — Vue Spécifique Vendeur (/produits)',
            fileName: 'uasz_hd_06_vendeur_produits.png',
            caption: 'Figure 18 : Catalogue vu depuis l’Espace Vendeur avec boutons « + Nouveau Produit », « Modifier » et « Vendre ».',
            role: 'Permet au Vendeur Comptoir de consulter visuellement les articles du magasin, d’ajouter de nouvelles références arrivées au comptoir et d’initier directement un encaissement.',
            layoutDesc: 'Conserve la barre latérale Émeraude de l’Espace Vendeur à gauche et le bouton « + Nouveau Produit » dans l’en-tête supérieur comme dans la barre d’actions du catalogue. Chaque carte présente la photo haute netteté du produit (ex. Ampoule LED Chantier, Brouette renforcée, Ciment SOCOCIM), son code EAN, son stock disponible et son prix TTC en FCFA.',
            actionsDesc: 'Sur chaque carte, le vendeur dispose des boutons « QR » (étiquette rayon), « Modifier » (mise à jour fiche/photo) et du bouton vert « Vendre » qui ouvre la caisse pré-remplie sur cet article. Conformément aux règles de sécurité, aucun bouton « Supprimer » n’apparaît pour le vendeur.',
            techDesc: 'Filtrage conditionnel des actions dans Produits/index.tsx couplé à la protection serveur : POST et PUT /api/produits acceptent VENDEUR, tandis que DELETE /api/produits/:id rejette VENDEUR par HTTP 403.',
          }),

          pageBreak(),

          // 7. VENDEUR MODAL AJOUT PRODUIT
          ...interfaceCard({
            num: '07',
            title: 'Modale d’Ajout d’un Nouveau Produit par le Vendeur Comptoir',
            fileName: 'uasz_hd_07_vendeur_modal_ajout.png',
            caption: 'Figure 19 : Formulaire modal complet de création d’un nouvel article ouvert depuis la session Vendeur.',
            role: 'Utilisé par le Vendeur Comptoir (ainsi que le Gestionnaire et l’Administrateur) pour enregistrer immédiatement un nouvel article de quincaillerie au catalogue.',
            layoutDesc: 'Fenêtre modale centrée au-dessus de l’espace Vendeur, structurée en champs clairement étiquetés : Désignation complète du produit, Code-barres EAN avec bouton « Générer auto », listes déroulantes Famille, Sous-famille et Fournisseur, Prix d’achat et Prix de vente en FCFA, Seuil d’alerte minimal, Date de péremption éventuelle (peintures, colles) et zone d’import photographique.',
            actionsDesc: 'Génération automatique d’un code-barres sénégalais valide (préfixe 604), téléversement d’une image produit depuis le poste ou sélection rapide, contrôle instantané de cohérence des prix et enregistrement immédiat au catalogue.',
            techDesc: 'Validation côté client via React Hook Form + Zod, puis envoi multipart/JSON vers POST /api/produits (autorisé par requireRole("ADMIN", "GESTIONNAIRE", "VENDEUR")), création Prisma et initialisation automatique des lignes StockDepot.',
          }),

          pageBreak(),

          // 8. VENDEUR VENTES & CAISSE
          ...interfaceCard({
            num: '08',
            title: 'Module Caisse Enregistreuse, Ventes Comptoir & Tickets (/ventes)',
            fileName: 'uasz_hd_08_vendeur_ventes.png',
            caption: 'Figure 20 : Module de gestion des ventes comptoir, encaissements Wave / Orange Money / Espèces et reçus (/ventes).',
            role: 'Poste quotidien du Vendeur Comptoir et de l’Administrateur pour enregistrer toutes les ventes réalisées au magasin et suivre la recette journalière.',
            layoutDesc: 'Affiche en haut les indicateurs de performance commerciale (recette cumulée en FCFA, nombre de ventes validées, répartition par moyen de paiement), un bouton proéminent « + Nouvelle Vente Comptoir » et le tableau chronologique détaillé des transactions avec numéro de reçu officiel, produit vendu, quantité, dépôt débité, canal de paiement et opérateur.',
            actionsDesc: 'Enregistrement d’une vente avec sélection du dépôt, contrôle en direct de la quantité maximale vendable, choix du mode d’encaissement (Espèces, Wave Mobile Money ou Orange Money) et génération/impression du ticket client.',
            techDesc: 'Exécute une transaction atomique prisma.$transaction sur POST /api/mouvements : si la quantité demandée excède le solde du dépôt, un Rollback immédiat et une erreur HTTP 400 empêchent tout stock négatif.',
          }),

          pageBreak(),

          // 9. GESTIONNAIRE DE STOCK DASHBOARD
          ...interfaceCard({
            num: '09',
            title: 'Tableau de Bord Logistique — Espace Gestionnaire de Stock',
            fileName: 'uasz_hd_09_gestionnaire_dashboard.png',
            caption: 'Figure 21 : Interface dédiée Gestionnaire de Stock (Fatou Sow — Charte Bleu Royal & pilotage des 3 dépôts).',
            role: 'Dédié au Gestionnaire de Stock / Chef Magasinier (gestionnaire@stockpro.sn) chargé de la tenue physique des entrepôts, des réceptions de livraisons et de l’équilibrage des stocks.',
            layoutDesc: 'Adopte l’identité visuelle Bleu Royal (« Espace Gestionnaire Stock », avatar « FS ») avec une barre latérale spécifique de 10 rubriques logistiques (sans accès à la Caisse Vendeur ni aux Utilisateurs/Paramètres Admin). Réunit 4 KPIs logistiques (2 500 unités totales en stock, produits en rupture, seuils bas, 5 fournisseurs), 4 tuiles d’actions rapides métier et deux panneaux inférieurs : « Articles à réapprovisionner en priorité » et « Capacités et Dépôts de stockage ».',
            actionsDesc: 'Déclencher une Nouvelle Entrée Stock à l’arrivée d’un camion fournisseur, ajouter un Nouveau Produit, procéder à un Ajustement d’inventaire ou inspecter l’état opérationnel des trois sites de Ziguinchor (Tilène, Boutout, Escale).',
            techDesc: 'Rendu par le composant spécialisé GestionnaireDashboard connecté en temps réel aux agrégations multi-dépôts de Prisma ORM.',
          }),

          pageBreak(),

          // 10. ETAT DES STOCKS
          ...interfaceCard({
            num: '10',
            title: 'État Consolidé des Stocks Multi-Dépôts & Valorisation (/stock)',
            fileName: 'uasz_hd_10_stock_depots.png',
            caption: 'Figure 22 : Vue analytique et tabulaire de l’état des stocks par entrepôt et valorisation financière (/stock).',
            role: 'Utilisé par le Gestionnaire de Stock, l’Administrateur et (en consultation de disponibilité) le Vendeur pour connaître la position exacte de chaque référence dans chaque dépôt.',
            layoutDesc: 'Présente des cartes de synthèse de valorisation d’inventaire, des filtres combinés (recherche texte, dépôt cible, état de santé du stock : En stock, Stock faible, Rupture) et une grille détaillée affichant pour chaque matériau ses quantités ventilées par entrepôt, son seuil minimal et sa valeur immobilisée en FCFA.',
            actionsDesc: 'Repérage visuel instantané des articles sous tension grâce aux badges sémantiques colorés, filtrage par site physique (Magasin Principal Escale, Entrepôt Central Boutout, Marché Tilène) et export des états d’inventaire.',
            techDesc: 'Exploite la table de jointure porteuse de données StockDepot (contrainte d’unicité composite produitId + depotId) via GET /api/stock et GET /api/depots.',
          }),

          pageBreak(),

          // 11. MOUVEMENTS DE STOCK
          ...interfaceCard({
            num: '11',
            title: 'Journal d’Audit des Mouvements de Stock (/mouvements)',
            fileName: 'uasz_hd_11_mouvements.png',
            caption: 'Figure 23 : Registre traçable des Entrées, Sorties et Ajustements d’inventaire (/mouvements).',
            role: 'Accessible au Gestionnaire de Stock et à l’Administrateur pour enregistrer les flux physiques d’entrepôt et auditer l’historique complet des opérations.',
            layoutDesc: 'Comprend un en-tête d’action (« + Nouveau Mouvement »), des filtres par type de flux (ENTREE, SORTIE, AJUSTEMENT, TRANSFERT) et un tableau horodaté listant la date/heure exacte, la désignation de l’article, le badge coloré du type d’opération, la quantité signée (+ / -), le dépôt impacté, l’auteur du mouvement et le motif justificatif.',
            actionsDesc: 'Saisir une réception de marchandise (incrémentation atomique du dépôt), déclarer une casse/perte via un ajustement d’inventaire motivé et rechercher tout mouvement passé à des fins de contrôle interne.',
            techDesc: 'Chaque enregistrement dans la table Mouvement est immuable (aucune suppression permise afin de garantir une piste d’audit comptable irréfutable) et met à jour StockDepot au sein d’une même transaction ACID.',
          }),

          pageBreak(),

          // 12. TRANSFERTS INTER-DEPOTS
          ...interfaceCard({
            num: '12',
            title: 'Module de Transferts Inter-Dépôts Atomiques (/transferts)',
            fileName: 'uasz_hd_12_transferts.png',
            caption: 'Figure 24 : Gestion des transferts internes de marchandises entre Boutout, Tilène et Magasin Escale (/transferts).',
            role: 'Outil clé du Gestionnaire de Stock et de l’Administrateur pour réapprovisionner le magasin de vente au centre-ville (Escale) à partir des réserves massives de l’Entrepôt Central Boutout.',
            layoutDesc: 'Affiche un résumé des sites logistiques actifs, un bouton d’action « + Nouveau Transfert Inter-Dépôts », une barre de filtrage rapide et l’historique dédié des transferts mentionnant le dépôt expéditeur, le dépôt destinataire, le matériau déplacé, le tonnage/quantité et le bon de transfert associé.',
            actionsDesc: 'Sélectionner un article, choisir le dépôt source et le dépôt destination (avec interdiction formelle de transférer vers le même dépôt), saisir la quantité à acheminer et référencer le bordereau du chauffeur.',
            techDesc: 'Appelle POST /api/mouvements/transfert qui exécute dans une unique transaction SQL le contrôle de suffisance sur le dépôt source, la décrémentation de la source, l’incrémentation de la cible et l’écriture du mouvement TRANSFERT.',
          }),

          pageBreak(),

          // 13. DEPOTS DE STOCKAGE
          ...interfaceCard({
            num: '13',
            title: 'Gestion des Entrepôts et Magasins de Stockage (/depots)',
            fileName: 'uasz_hd_13_depots.png',
            caption: 'Figure 25 : Administration et supervision des sites physiques de stockage de Ziguinchor (/depots).',
            role: 'Utilisé par l’Administrateur et le Gestionnaire de Stock pour structurer l’implantation géographique multi-sites de la quincaillerie à Ziguinchor.',
            layoutDesc: 'Présente sous forme de cartes structurées chacun des sites enregistrés (Magasin Principal Escale, Entrepôt Central Boutout, Deuxième Magasin Marché Tilène) avec leur localisation, leur statut d’activité, le nombre de références hébergées et le volume total d’unités entreposées.',
            actionsDesc: 'Créer un nouveau dépôt lors de l’ouverture d’une annexe commerciale en Casamance, modifier l’adresse ou le responsable d’un site existant et inspecter le détail des stocks rattachés.',
            techDesc: 'Connecté aux endpoints REST GET, POST et PUT /api/depots sécurisés par authentification JWT et vérification RBAC.',
          }),

          pageBreak(),

          // 14. CATEGORIES & FAMILLES
          ...interfaceCard({
            num: '14',
            title: 'Classification par Familles et Sous-Familles de Quincaillerie (/categories)',
            fileName: 'uasz_hd_14_categories.png',
            caption: 'Figure 26 : Organisation taxinomique du catalogue en familles et sous-familles métiers (/categories).',
            role: 'Accessible à l’Administrateur, au Gestionnaire de Stock, au Vendeur (pour structurer les rayons et nouveaux produits) et en consultation aux Clients.',
            layoutDesc: 'Expose sous forme de grille claire les grandes familles de quincaillerie (Matériaux de construction, Plomberie & Sanitaire, Électricité & Éclairage, Peinture & Étanchéité, Outillage Professionnel, Quincaillerie & Fixations), accompagnées du nombre d’articles rattachés et de leurs sous-familles respectives.',
            actionsDesc: 'Créer une nouvelle famille ou sous-famille de matériaux, renommer un rayon existant et filtrer le catalogue par spécialité technique du bâtiment.',
            techDesc: 'Repose sur la relation hiérarchique 1:N Famille -> SousFamille -> Produit gérée via les routes /api/produits/familles.',
          }),

          pageBreak(),

          // 15. ANNUAIRE FOURNISSEURS
          ...interfaceCard({
            num: '15',
            title: 'Annuaire et Gestion des Fournisseurs Agréés (/fournisseurs)',
            fileName: 'uasz_hd_15_fournisseurs_annuaire.png',
            caption: 'Figure 27 : Répertoire des industriels et grossistes partenaires de la quincaillerie (/fournisseurs).',
            role: 'Exploité par l’Administrateur, le Gestionnaire de Stock et le Gestionnaire des Commandes pour centraliser les relations B2B avec les usines et importateurs.',
            layoutDesc: 'Présente en cartes détaillées l’ensemble des partenaires industriels (SOCOCIM Industries Sénégal, Comptoir Métallurgique CMC, Seigneurie Peintures, Africaine de Plomberie et Tubes PVC, Sénégalaise d’Électricité) avec interlocuteur commercial, téléphone (+221), email, adresse et nombre de commandes passées.',
            actionsDesc: 'Enregistrer un nouveau fournisseur (avec modèles pré-remplis d’industriels sénégalais), mettre à jour ses coordonnées commerciales et consulter l’historique complet des bons de commande qui lui ont été adressés.',
            techDesc: 'Interfacé avec GET, POST et PUT /api/fournisseurs, avec validation Zod des coordonnées et liaison relationnelle vers Produit et BonCommande.',
          }),

          pageBreak(),

          // 16. GESTIONNAIRE DES COMMANDES DASHBOARD
          ...interfaceCard({
            num: '16',
            title: 'Tour de Contrôle — Espace Gestionnaire des Commandes',
            fileName: 'uasz_hd_16_commandes_dashboard.png',
            caption: 'Figure 28 : Interface dédiée Gestionnaire des Commandes (Amadou Ba — Charte Violette & pilotage des achats).',
            role: 'Conçu exclusivement pour le Gestionnaire des Commandes (commandes@stockpro.sn) chargé de piloter le cycle d’approvisionnement, la validation des commandes et le règlement des fournisseurs.',
            layoutDesc: 'Affiche l’univers visuel Violet (« Centrale des Commandes », monogramme « AB ») avec une barre latérale dédiée de 6 rubriques ciblées. L’écran regroupe une bannière opérationnelle, 5 cartes KPIs (Total commandes, En attente de validation, En préparation, Livrées & Soldées, Volume financier de 2 180 000 FCFA), un bandeau d’alerte d’action prioritaire et la table interactive filtrable par statut.',
            actionsDesc: 'Filtrer en un clic les commandes En attente / En préparation / Soldées, déclencher le paiement mobile fournisseur (« Encaisser Wave/OM »), ouvrir le panneau de traitement (« Traiter ») ou créer une « + Nouvelle Commande ».',
            techDesc: 'Propulsé par CommandesDashboard.tsx et sécurisé côté API par requireRole("ADMIN", "GESTIONNAIRE", "GESTIONNAIRE_COMMANDES").',
          }),

          pageBreak(),

          // 17. BONS DE COMMANDE
          ...interfaceCard({
            num: '17',
            title: 'Gestion Détaillée des Bons de Commande & Export PDF (/commandes)',
            fileName: 'uasz_hd_17_bons_commande.png',
            caption: 'Figure 29 : Suivi du cycle de vie des Bons de Commande fournisseurs, réception stock et édition PDF (/commandes).',
            role: 'Utilisé par l’Administrateur, le Gestionnaire des Commandes et le Gestionnaire de Stock pour émettre, réceptionner et clôturer les commandes d’achat.',
            layoutDesc: 'Tableau structuré haute lisibilité présentant la référence unique (ex. CMD-BC-2026-004, BC-2026-0002), le fournisseur destinataire, la date d’émission, le détail des lignes d’articles, le montant total TTC en FCFA, le badge d’état du workflow et les boutons d’actions documentaires.',
            actionsDesc: 'Créer un bon multi-lignes avec calcul automatique du total, faire progresser le statut (Brouillon -> En attente -> Validée -> Reçue -> Soldée), télécharger le Bon de Commande officiel en PDF prêt à signer et régler par Wave ou Orange Money.',
            techDesc: 'Lors du passage au statut RECU, le serveur incrémente automatiquement les quantités correspondantes dans StockDepot et génère le document officiel à la volée via PDFKit.',
          }),

          pageBreak(),

          // 18. PORTAIL FOURNISSEUR PARTENAIRE
          ...interfaceCard({
            num: '18',
            title: 'Portail Partenaire B2B — Espace Fournisseur Agréé',
            fileName: 'uasz_hd_18_fournisseur_portail.png',
            caption: 'Figure 30 : Interface dédiée Fournisseur Partenaire (Africaine de Plomberie / Partenaires — Charte Ambre B2B).',
            role: 'Ouvert aux fournisseurs partenaires sous contrat afin de leur offrir une visibilité transparente sur l’écoulement de leurs propres produits déposés à Ziguinchor et sur les commandes reçues.',
            layoutDesc: 'Bascule sur la charte Ambre Doré (« Portail Fournisseur ») avec une barre latérale strictement restreinte à 4 menus externes (Espace Partenaire, Commandes Reçues, Articles Référencés, Suivi & Réclamations). Présente l’en-tête de l’entreprise partenaire, 5 indicateurs (produits référencés, ruptures, stocks bas, disponibles, valorisation de 1 393 900 FCFA) et la table détaillée de ses seuls articles.',
            actionsDesc: 'Surveiller en direct les niveaux de stock en magasin principal et en entrepôt central afin d’anticiper les livraisons de réapprovisionnement, consulter ses bons de commande et suivre d’éventuels litiges de livraison.',
            techDesc: 'Cloisonnement strict des données (Data Isolation) : le portail filtre automatiquement le catalogue et les commandes sur le fournisseurId rattaché au compte connecté, interdisant toute vue sur les fournisseurs concurrents.',
          }),

          pageBreak(),

          // 19. ESPACE CLIENT BTP DASHBOARD
          ...interfaceCard({
            num: '19',
            title: 'Boutique Express en Ligne — Espace Client BTP',
            fileName: 'uasz_hd_19_client_dashboard.png',
            caption: 'Figure 31 : Interface dédiée Client BTP (Cheikh Tidiane Sène — Charte Bleu Océan & commandes Wave/Orange Money).',
            role: 'Destiné aux chefs de chantiers, entrepreneurs BTP, artisans et particuliers (client@gmail.com) souhaitant vérifier la disponibilité des matériaux et commander à distance.',
            layoutDesc: 'Arbore une charte Bleu Océan lumineuse (« Boutique Client BTP », avatar « CT ») et une barre latérale simplifiée à 4 rubriques commerciales (Boutique Express, Catalogue & Tarifs, Rayons Quincaillerie, Avis & Réclamations). Comporte une bannière d’accueil personnalisée, une carte promotionnelle d’achat en ligne, 4 KPIs personnels du client (746 000 FCFA d’achats, 82 unités achetées, 3 commandes, mode Wave/OM) et un moteur de recherche rapide de matériaux.',
            actionsDesc: 'Rechercher un matériau (ciment, fer à béton, brouette, peinture), consulter son solde réel avant de déplacer un camion au dépôt, passer commande et payer instantanément par téléphone mobile.',
            techDesc: 'Toutes les routes sensibles d’administration, de gestion interne des stocks et des coûts d’achat fournisseurs sont verrouillées par ProtectedRoute côté React et requireRole côté API.',
          }),

          pageBreak(),

          // 20. CATALOGUE CLIENT BTP
          ...interfaceCard({
            num: '20',
            title: 'Catalogue Public & Tarifs — Vue Client BTP (/produits)',
            fileName: 'uasz_hd_20_client_catalogue.png',
            caption: 'Figure 32 : Consultation du catalogue public et achat direct depuis l’Espace Client BTP (/produits).',
            role: 'Permet au Client BTP de parcourir visuellement tous les rayons de la quincaillerie avec les prix publics TTC affichés en toute transparence.',
            layoutDesc: 'Intégré dans le cadre Bleu Océan du Client BTP (sans aucun bouton « + Nouveau Produit », « Modifier » ni « Supprimer »). Affiche la grille illustrée des matériaux avec photos, familles, disponibilités en temps réel et tarifs unitaires en FCFA.',
            actionsDesc: 'Filtrer les matériaux par rayon (Gros œuvre, Plomberie, Électricité, Peinture), scanner ou afficher le QR Code d’information technique d’un article et lancer un achat réglé via Wave ou Orange Money.',
            techDesc: 'Même composant Produits/index.tsx rendu en mode lecture/achat sécurisé selon user.role === Role.USER, démontrant la réutilisabilité modulaire de l’architecture React.',
          }),

          pageBreak(),

          // 21. AVIS CLIENTS & LITIGES
          ...interfaceCard({
            num: '21',
            title: 'Module Qualité : Avis Clients, Réponses Vendeur & Litiges (/litiges-avis)',
            fileName: 'uasz_hd_21_avis_litiges.png',
            caption: 'Figure 33 : Gestion intégrée de la satisfaction client, modération des avis et suivi des litiges (/litiges-avis).',
            role: 'Partagé selon des droits adaptés entre les Clients (dépôt d’avis et signalement), les Vendeurs (réponse commerciale), le Gestionnaire des Commandes et l’Administrateur (arbitrage et clôture).',
            layoutDesc: 'Structuré autour d’indicateurs de satisfaction (note moyenne sur 5 étoiles, nombre d’avis vérifiés, dossiers de litiges ouverts/résolus) et de deux onglets complémentaires : « Avis & Évaluations Produits » et « Dossiers de Litiges & Réclamations » avec badges de priorité (Haute, Moyenne, Basse).',
            actionsDesc: 'Publier une évaluation étoilée sur un matériau acheté, rédiger une réponse officielle du magasin, ouvrir un ticket de litige (écart de livraison, sac endommagé, double prélèvement mobile) et enregistrer la décision de régularisation.',
            techDesc: 'S’appuie sur les tables relationnelles AvisClient et Litige via les routes dédiées /api/avis et /api/litiges.',
          }),

          pageBreak(),

          // 22. RAPPORTS ANALYTIQUES & EXPORTS
          ...interfaceCard({
            num: '22',
            title: 'Centre de Rapports Analytiques & Exports PDF / Excel (/rapports)',
            fileName: 'uasz_hd_22_rapports.png',
            caption: 'Figure 34 : Tableaux de synthèse financière, rotation des stocks et exports officiels PDF / Excel (/rapports).',
            role: 'Destiné à l’Administrateur et au Gestionnaire de Stock pour l’aide à la décision, le bilan mensuel de rentabilité et la préparation des états comptables.',
            layoutDesc: 'Réunit des sélecteurs de période d’analyse, des cartes de synthèse financière (chiffre d’affaires global, valeur d’achat du stock, marge brute prévisionnelle, taux de rotation), des graphiques comparatifs par famille de matériaux et des boutons d’exportation documentaire.',
            actionsDesc: 'Générer et télécharger en un clic l’état complet d’inventaire valorisé au format Microsoft Excel (.xlsx) pour l’expert-comptable ou éditer un rapport exécutif au format PDF prêt à imprimer.',
            techDesc: 'Propulsé côté Backend par les moteurs ExcelJS (feuilles formatées avec formules et colonnes calibrées) et PDFKit sur les routes GET /api/rapports/*.',
          }),

          pageBreak(),

          // 23. ADMINISTRATION DES UTILISATEURS
          ...interfaceCard({
            num: '23',
            title: 'Administration des Comptes Utilisateurs & Approbation RBAC (/utilisateurs)',
            fileName: 'uasz_hd_23_utilisateurs.png',
            caption: 'Figure 35 : Gouvernance des accès, attribution des 6 rôles métiers et activation des comptes (/utilisateurs).',
            role: 'Strictement réservé à l’Administrateur système (accès bloqué pour tous les autres profils) afin de gouverner la sécurité humaine de l’entreprise.',
            layoutDesc: 'Présente les compteurs de comptes actifs/en attente, un bouton « + Nouvel Utilisateur », des filtres par rôle et une table claire affichant pour chaque collaborateur ou partenaire son identité, son email, son téléphone, son badge de rôle coloré (ADMIN, GESTIONNAIRE, VENDEUR, GESTIONNAIRE_COMMANDES, FOURNISSEUR, USER), son statut Actif/En attente et les boutons d’administration.',
            actionsDesc: 'Approuver et activer en un clic une nouvelle inscription en attente, modifier le rôle ou le dépôt d’affectation d’un agent, suspendre immédiatement un compte en cas de départ d’un employé et consulter l’historique de ses opérations.',
            techDesc: 'Protégé par authenticateJWT + requireRole("ADMIN") sur /api/utilisateurs ; les mots de passe ne transitent jamais en clair et sont systématiquement exclus des réponses JSON (select Prisma sécurisé).',
          }),

          pageBreak(),

          // 24. PARAMETRES SYSTEME & QR CODE
          ...interfaceCard({
            num: '24',
            title: 'Paramètres Généraux, QR Code Officiel & Passerelles Wave/OM (/parametres)',
            fileName: 'uasz_hd_24_parametres.png',
            caption: 'Figure 36 : Configuration générale de la quincaillerie, QR Code établissement et intégrations Mobile Money (/parametres).',
            role: 'Réservé à l’Administrateur pour personnaliser l’identité légale de la quincaillerie, les règles globales d’alertes et les connecteurs de paiement mobile.',
            layoutDesc: 'Organisé en deux colonnes équilibrées précédées d’une barre de 4 onglets (« Profil Quincaillerie », « Règles d’Alertes », « Paiements Wave & OM », « Sécurité & Sauvegarde »). La colonne gauche regroupe les informations officielles de l’établissement à Ziguinchor (NINEA, RCCM, téléphone +221, devise FCFA), tandis que la colonne droite génère en direct le QR Code officiel haute résolution de la boutique.',
            actionsDesc: 'Modifier les coordonnées figurant sur les factures PDF, télécharger l’affiche QR Code officielle à apposer au comptoir, configurer les numéros marchands Wave / Orange Money et déclencher une sauvegarde de sécurité.',
            techDesc: 'Génération vectorielle dynamique du QR Code via la bibliothèque qrcode et persistance réactive des préférences d’exploitation.',
          }),

          pageBreak(),

          // 25. RESPONSIVE MOBILE
          ...interfaceCard({
            num: '25',
            title: 'Interface Mobile Responsive sur Smartphone (Format Tactile 430 px)',
            fileName: 'uasz_hd_25_responsive_mobile.png',
            caption: 'Figure 37 : Rendu adaptatif sans débordement sur écran de smartphone (Espace Vendeur mobile avec bouton menu tiroir).',
            role: 'Permet au Vendeur en déplacement dans les allées du dépôt, au Gestionnaire lors d’un pointage physique ou au Client BTP sur son chantier d’utiliser l’application depuis un simple smartphone 4G/Wi-Fi.',
            layoutDesc: 'Sur largeur mobile (390–430 px), la barre latérale fixe s’efface automatiquement au profit d’un bouton menu hamburger tactile en haut à gauche ; les grilles de 4 indicateurs se replient proprement en cartes empilées lisibles à une main sans aucune coupure horizontale ni chevauchement de texte.',
            actionsDesc: 'Ouvrir le tiroir latéral coulissant pour changer de rubrique, ajouter un produit avec prise de photo directe par la caméra du téléphone ou enregistrer une vente mobile rapide.',
            techDesc: 'Assuré par les media queries responsives de frontend/src/index.css (@media max-width: 1024px et 640px) et l’état mobileMenuOpen partagé entre Layout, Navbar et Sidebar.',
            imgW: 280,
            imgH: 560,
          }),

          pageBreak(),

          // 26. SWAGGER OPENAPI 3.0
          ...interfaceCard({
            num: '26',
            title: 'Portail Interactif de Documentation API RESTful OpenAPI 3.0 (/api-docs)',
            fileName: 'uasz_hd_26_swagger_openapi.png',
            caption: 'Figure 38 : Documentation technique interactive Swagger UI exposant l’ensemble des routes REST (/api-docs).',
            role: 'Destiné aux développeurs, auditeurs techniques et membres du jury souhaitant inspecter le contrat formel de l’API Backend et tester les requêtes HTTP en direct.',
            layoutDesc: 'Interface standardisée Swagger OpenAPI 3.0 présentant l’en-tête « StockPro Ziguinchor API 1.0.0 OAS 3.0 », le bouton cadenas vert « Authorize » pour injecter un jeton Bearer JWT et le regroupement méthodique des endpoints par domaine (Authentification, Produits, Mouvements, Dépôts, Commandes, Alertes, Paiements Wave).',
            actionsDesc: 'Consulter les schémas JSON d’entrée/sortie, injecter un jeton JWT d’essai et exécuter directement des appels GET/POST/PUT/DELETE (« Try it out ») en visualisant les codes HTTP réels (200, 201, 400, 401, 403).',
            techDesc: 'Servi dynamiquement par swagger-ui-express à partir du fichier contractuel backend/openapi.yaml maintenu en parfaite synchronisation avec les contrôleurs Express.',
          }),

          pageBreak(),

          // ───────────────────────────────────────────────────────────────────
          // 4.5 TESTS UNITAIRES, D'INTÉGRATION ET FONCTIONNELS
          // ───────────────────────────────────────────────────────────────────
          h2('4.5 Tests unitaires, d’intégration automatisés et validation fonctionnelle'),
          p('La validation logicielle de StockPro Ziguinchor repose sur un double dispositif : (1) une suite de tests automatisés exécutée avec Vitest et Supertest sur le code Backend TypeScript, et (2) une campagne complète de tests fonctionnels de bout en bout couvrant les six interfaces métiers.'),

          h3('a) Résultats des tests unitaires et d’intégration automatisés (Vitest & Supertest)'),
          styledTable(
            ['Fichier de suite de tests', 'Nature des vérifications automatisées', 'Tests réussis', 'Résultat'],
            [
              ['tests/unit/alerteService.test.ts', 'Détection unitaire des seuils minimums, péremptions proches et sélection des canaux Email/SMS.', '3 / 3', 'PASSÉ (100%)'],
              ['tests/unit/waveService.test.ts', 'Génération de session Wave Checkout, validation téléphone +221, signature webhook et gestion d’erreurs.', '6 / 6', 'PASSÉ (100%)'],
              ['tests/integration/auth.test.ts', 'Connexion JWT valide (200), rejet mot de passe erroné (401), blocage compte inactif (403) et profil /auth/me.', '6 / 6', 'PASSÉ (100%)'],
              ['tests/integration/produits.test.ts', 'Lecture catalogue, création autorisée pour ADMIN (201) et VENDEUR (201), rejet strict client USER (403), validation Zod (400).', '6 / 6', 'PASSÉ (100%)'],
              ['tests/integration/mouvements.test.ts', 'Entrée de stock (201), sortie valide (201), rejet stock insuffisant (400), validation schéma et protection 401.', '5 / 5', 'PASSÉ (100%)'],
              ['TOTAL SUITE AUTOMATISÉE', '5 suites complètes exécutées sans aucune régression', '26 / 26', 'PASSÉ (100%)'],
            ],
            [28, 44, 14, 14]
          ),

          h3('b) Matrice des tests fonctionnels multi-profils exécutés'),
          styledTable(
            ['ID', 'Cas de test fonctionnel', 'Profil / Entrée', 'Résultat attendu', 'Résultat observé', 'Statut'],
            [
              ['T01', 'Authentification & interface Admin', 'admin@stockpro.sn', 'Menu Rose Poudré 15 rubriques & Dashboard Admin', 'Interface Admin chargée, 15 menus actifs', 'SUCCÈS'],
              ['T02', 'Authentification & interface Vendeur', 'vendeur@stockpro.sn', 'Menu Émeraude 6 rubriques & Caisse Comptoir', 'Espace Vendeur isolé, menus Admin masqués', 'SUCCÈS'],
              ['T03', 'Ajout de produit par le Vendeur', 'VENDEUR -> + Nouveau Produit', 'Création HTTP 201 & initialisation multi-dépôts', 'Produit créé et visible immédiatement au catalogue', 'SUCCÈS'],
              ['T04', 'Sécurité RBAC création produit', 'Client USER -> POST /api/produits', 'Blocage HTTP 403 Privilèges insuffisants', 'Requête rejetée en 2 ms avec statut HTTP 403', 'SUCCÈS'],
              ['T05', 'Vente comptoir nominale ACID', 'Vendeur : 5 sacs Ciment (Espèces)', 'Déduction immédiate du stock & ticket REC-XXXX', 'Stock décrémenté atomiquement et reçu généré', 'SUCCÈS'],
              ['T06', 'Protection contre stock négatif', 'Quantité demandée > stock dépôt', 'Annulation transaction (Rollback) & HTTP 400', 'Stock inchangé en base, message d’alerte clair', 'SUCCÈS'],
              ['T07', 'Interface Gestionnaire de Stock', 'gestionnaire@stockpro.sn', 'Menu Bleu Royal 10 rubriques & pilotage dépôts', 'Espace logistique affiché avec stocks réels', 'SUCCÈS'],
              ['T08', 'Transfert inter-dépôts atomique', 'Boutout -> Magasin Escale (20 u.)', 'Débit source & crédit destination simultanés', 'Soldes mis à jour et mouvement TRANSFERT tracé', 'SUCCÈS'],
              ['T09', 'Centre des Alertes & Acquittement', '/alertes (Ruptures & Péremptions)', 'Affichage 4 KPIs, photos réelles, règle & acquittement', 'Règle enregistrée et alerte acquittée en direct', 'SUCCÈS'],
              ['T10', 'Interface Gest. des Commandes', 'commandes@stockpro.sn', 'Menu Violet 6 rubriques & suivi bons commande', 'Centrale commandes active, export PDF valide', 'SUCCÈS'],
              ['T11', 'Portail Fournisseur Partenaire', 'fournisseur@sococim.sn', 'Menu Ambre 4 rubriques & produits partenaires', 'Isolation stricte sur les articles du fournisseur', 'SUCCÈS'],
              ['T12', 'Boutique Client & Paiement Wave/OM', 'client@gmail.com (+221 77...)', 'Menu Bleu Océan & validation paiement mobile', 'Commande enregistrée et règlement Wave/OM validé', 'SUCCÈS'],
              ['T13', 'Inscription & blocage avant validation', 'Nouveau compte sur /login', 'Création actif=false, connexion refusée avant Admin', 'Compte bloqué (403) puis autorisé après activation', 'SUCCÈS'],
              ['T14', 'Rendu Responsive multi-écrans', '1920px, 1280px, 1024px, 430px', 'Aucun chevauchement ni espace vide parasite', 'Grilles adaptatives fluides et tiroir mobile net', 'SUCCÈS'],
            ],
            [7, 22, 19, 22, 20, 10]
          ),

          pageBreak(),

          // ───────────────────────────────────────────────────────────────────
          // CHAPITRE 5 : CONCLUSION GÉNÉRALE & BIBLIOGRAPHIE
          // ───────────────────────────────────────────────────────────────────
          h1('5. Conclusion'),
          h2('5.1 Bilan du projet'),
          p('Ce projet opérationnel de fin de cycle Licence en Ingénierie Informatique nous a permis de concevoir, réaliser, tester et préparer pour le Cloud la plateforme complète « StockPro Ziguinchor », répondant concrètement aux problématiques de gestion multi-dépôts des quincailleries de Casamance. Sur le plan fonctionnel, tous les objectifs fixés ont été atteints et dépassés : six espaces métiers entièrement distincts (Administrateur, Gestionnaire de Stock, Vendeur Comptoir avec capacité d’ajout de produits, Gestionnaire des Commandes, Fournisseur Partenaire et Client BTP), synchronisation transactionnelle ACID entre la caisse et les dépôts, Centre des Alertes refondu avec une ergonomie professionnelle haut de gamme, prise en charge des paiements mobiles Wave et Orange Money, gestion des avis/litiges, exports PDF/Excel et documentation OpenAPI 3.0.'),
          p('Sur le plan académique et humain, ce travail en binôme sous la direction de M. NIANG a consolidé notre maîtrise de l’ensemble du cycle de vie du Génie Logiciel : analyse orientée objet UML complète (12 diagrammes normalisés), architecture TypeScript Full-Stack, sécurité RBAC, automatisation des tests unitaires et d’intégration (26/26 tests réussis) et packaging Cloud unifié.'),

          h2('5.2 Difficultés rencontrées et solutions apportées'),
          bullet('Garantir l’absence totale de stock négatif lors de ventes rapprochées tout en initialisant proprement les stocks multi-dépôts à la création d’un produit. Solution : utilisation systématique des transactions atomiques Prisma ($transaction) et d’opérations upsert sur la table associative StockDepot.', '1. Cohérence transactionnelle multi-dépôts :'),
          bullet('Éviter qu’une même barre latérale ou un même écran générique ne s’affiche pour tous les utilisateurs, et éliminer les débordements visuels sur écrans d’ordinateurs portables ou smartphones. Solution : refonte complète du gestionnaire de session useAuth et de la navigation dynamique par rôle, associée à un système de grilles CSS responsives adaptatives.', '2. Personnalisation stricte par rôle et ergonomie multi-écrans :'),
          bullet('Unifier le Frontend React et l’API Express + SQLite dans une seule unité déployable dans le Cloud sans dépendre d’un tunnel local sur le poste développeur. Solution : mise en place d’un serveur Express monolithique servant le build statique ainsi que d’un pipeline Serverless Node 22 embarquant les binaires Prisma Linux.', '3. Packaging Cloud Full-Stack unifié :'),

          h2('5.3 Perspectives d’évolution'),
          bullet('Raccordement direct aux clés API marchandes de production Wave Business et Sonatel Orange Money WebPay dès l’immatriculation commerciale d’une quincaillerie pilote à Ziguinchor, accompagné d’une bascule PostgreSQL managée.', '1. Connexion aux API marchandes financières de production :'),
          bullet('Ajout d’un mode Progressive Web App (PWA) avec synchronisation différée sur IndexedDB afin de permettre au vendeur comptoir de continuer à encaisser même lors d’une coupure temporaire d’électricité ou de réseau internet.', '2. Mode hors-ligne résilient (Offline-First) :'),
          bullet('Exploitation de l’historique des mouvements saisonniers (saison sèche à forte activité BTP vs hivernage en Casamance) par un module d’apprentissage automatique anticipant automatiquement les quantités optimales de commande fournisseur.', '3. Prévision intelligente de la demande saisonnière :'),

          h2('Bibliographie et Webographie'),
          bullet('Pressman, R. S., & Maxim, B. R. (2020). Software Engineering: A Practitioner’s Approach (9th ed.). McGraw-Hill Education.'),
          bullet('Martin, R. C. (2018). Clean Architecture: A Craftsman’s Guide to Software Structure and Design. Prentice Hall.'),
          bullet('Audibert, L. (2019). UML 2 : De l’apprentissage à la pratique. Éditions Ellipses.'),
          bullet('Canevas officiel de rédaction des Projets Opérationnels et Rapports de Stage — Département Informatique, UFR des Sciences et Technologies, Université Assane Seck de Ziguinchor (UASZ), 2025-2026.'),
          bullet('Documentation officielle React 18 & TypeScript — https://react.dev/ & https://www.typescriptlang.org/docs/'),
          bullet('Documentation officielle Prisma ORM & Vitest — https://www.prisma.io/docs/ & https://vitest.dev/'),
          bullet('Spécification OpenAPI 3.0 / Swagger — https://swagger.io/specification/'),
        ],
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  for (const outPath of OUTPUT_PATHS) {
    try {
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.writeFileSync(outPath, buffer);
      console.log(`Saved report (${Math.round(buffer.length / 1024)} KB) -> ${outPath}`);
    } catch (err) {
      console.warn(`Could not write to ${outPath}:`, err.message);
    }
  }
  console.log('OFFICIAL UASZ LARGE-PRINT HD FINAL REPORT GENERATED SUCCESSFULLY!');
}

generateReport().catch((err) => {
  console.error(err);
  process.exit(1);
});
