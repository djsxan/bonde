// MARCOS DO CENTRO: lugares reais, em metros (x = leste, z = sul). Posições lidas do OpenStreetMap (ODbL).
// larg = frente, prof = fundo; giro fixa a direção da frente (graus, 0 = sul, 90 = leste)
export const MARCOS = [
  { id: 'palace', x: -134, z: 7054, larg: 94, prof: 40, r: 50 },
  { id: 'amanha', x: -172, z: -985, larg: 60, prof: 300, r: 60, solto: 1, giro: 206 },
  { id: 'mar', x: -400, z: -712, larg: 62, prof: 26, r: 30 },
  { id: 'anoite', x: -312, z: -628, larg: 34, prof: 40, r: 25 },
  { id: 'mosteiro', x: 8, z: -691, larg: 70, prof: 60, r: 52, solto: 1, giro: 200 },
  { id: 'candelaria', x: 24, z: -243, larg: 42, prof: 74, r: 34, solto: 1, giro: 104 },
  { id: 'ccbb', x: 200, z: -200, larg: 60, prof: 46, r: 32 },
  { id: 'carmo', x: 235, z: 20, larg: 24, prof: 46, r: 20 },
  { id: 'paco', x: 392, z: 62, larg: 62, prof: 44, r: 32 },
  { id: 'tiradentes', x: 462, z: 178, larg: 62, prof: 52, r: 34 },
  { id: 'fazenda', x: 498, z: 655, larg: 96, prof: 44, r: 46 },
  { id: 'municipal', x: 138, z: 668, larg: 44, prof: 74, r: 38, solto: 1, giro: 338 },
  { id: 'camara', x: 162, z: 800, larg: 40, prof: 34, r: 26 },
  { id: 'biblioteca', x: 288, z: 742, larg: 74, prof: 54, r: 38 },
  { id: 'belasartes', x: 236, z: 628, larg: 66, prof: 50, r: 34 },
  { id: 'avcentral', x: 62, z: 500, larg: 78, prof: 26, r: 38 },
  { id: 'convento', x: -120, z: 480, larg: 60, prof: 40, r: 50, solto: 1, giro: 20 },
  { id: 'bndes', x: -222, z: 588, larg: 54, prof: 54, r: 36 },
  { id: 'petroleo', x: -128, z: 742, larg: 62, prof: 62, r: 42, solto: 1, giro: 340 },
  { id: 'catedral', x: -284, z: 868, larg: 90, prof: 90, r: 48, solto: 1 },
];
// praças e largos: ninguém constrói aqui [x, z, raio]
export const PRACAS = [[-330, -800, 62], [-250, -740, 34], [455, 10, 62], [400, -20, 30], [172, 760, 40], [190, 850, 34], [330, 1010, 40], [420, 1010, 22], [20, 640, 22], [-60, 520, 34], [-230, 1050, 46], [-300, 1165, 40], [690, 960, 60], [95, -300, 30], [-40, -260, 22]];
// cruzamentos: [x, z, nome, lados (0 = os dois)]
export const RUAS_CENTRO = [
  [-745, -940, 'R. Souza e Silva', 1], [-560, -865, 'R. Sacadura Cabral', 1], [-232, -565, 'R. Dom Gerardo', -1], [-207, -500, 'R. São Bento', 0], [-160, -351, 'Av. Mal. Floriano', 1], [-158, -345, 'R. Visc. de Inhaúma', -1], [-144, -296, 'R. Teófilo Otoni', 0], [-35, -195, 'R. da Quitanda', 1],
  [165, -160, 'R. da Alfândega', 1], [184, -124, 'R. Buenos Aires', 1], [208, -86, 'R. do Rosário', 1], [240, -38, 'R. do Ouvidor', 0], [294, 44, 'R. Sete de Setembro', 1], [350, 116, 'R. da Assembleia', 1], [398, 214, 'R. São José', 1],
  [516, 500, 'Av. Alm. Barroso', 1], [538, 575, 'R. Araújo Porto Alegre', 1], [598, 772, 'R. Santa Luzia', 0], [622, 838, 'Av. Franklin Roosevelt', -1],
  [470, 1026, 'Av. Calógeras', 1], [262, 890, 'R. Santa Luzia', 1], [246, 836, 'R. Pedro Lessa', 1], [196, 670, 'R. Araújo Porto Alegre', 1], [205, 700, 'R. Evaristo da Veiga', -1],
  [-20, 603, 'Av. Treze de Maio', 1], [-90, 620, 'R. Senador Dantas', -1], [-120, 1015, 'R. Evaristo da Veiga', -1], [-128, 980, 'R. dos Arcos', 1], [-352, 1108, 'R. do Lavradio', 1], [-352, 1108, 'R. Joaquim Silva', -1],
];
