// Nomes INVENTADOS, só para ver as áreas de parceiros em casa: /?comercial=exemplo em localhost ou na rede local. Nunca aparece no site público.
const url = 'https://example.com/';
export const EXEMPLO = {
  parceiros: [{ nome: 'Café Exemplo', cidade: 'Santos', url, texto: ['Texto de exemplo: um café perto do porto, com visita à torrefação.', 'Sample text: a café near the port, with a tour of the roastery.'] },
    { nome: 'Pousada Exemplo', cidade: 'Ubatuba', url, texto: ['Texto de exemplo: uma pousada a duas quadras da praia.', 'Sample text: an inn two blocks from the beach.'] },
    { nome: 'Museu Exemplo', cidade: 'Jaú', url, texto: ['Texto de exemplo: a história da ferrovia, com entrada grátis aos domingos.', 'Sample text: railway history, free on Sundays.'] }],
  roteiros: [{ roteiro: 'santos', nome: 'Café Exemplo', url }], pinturas: [{ id: 'marca-exemplo', n: ['Pintura Exemplo', 'Sample paint'], f: '#5b3f8c', w: '#f2d6ff', nome: 'Marca Exemplo', url }], apoio: { url }, empresas: { url },
};
