/**
 * Atlas do Planeta Lume: um mundo com a geografia do nosso, mas com países, cidades, bolsas e empresas
 * de nomes FICTÍCIOS (parecidos para ajudar a lembrar, sem serem os reais). Tudo é só para aprender.
 */
import type { AssetDef, Market } from '../types';
import type { CountryId } from './countries';

export interface AtlasExchange { code: string; name: string; kind: string; country: string; desc: string }
export interface AtlasCompany { name: string; ticker: string; sector: string }
export interface AtlasCity {
  id: string;
  name: string;
  country: string;
  lon: number;
  lat: number;
  exch: string;
  market: Market;
  /** empresas novas criadas para essa cidade (viram ativos negociáveis) */
  companies: AtlasCompany[];
  /** ativos que já existiam no jogo e pertencem à cidade */
  assets: string[];
  /** quando a cidade é jogável (um dos 12 países com cidade em 3D) */
  hub?: CountryId;
}

export const WORLD_EXCHANGES: Record<string, AtlasExchange> = {
  BSOL: { code: 'BSOL', name: 'Bolsa de Solara', kind: 'Bolsa nacional de Solara', country: 'Solara', desc: 'A bolsa principal de Solara, em Sampa Solar. Negocia em Real Solario (SR$) e acompanha a Selic fictícia.' },
  BFOL: { code: 'BFOL', name: 'Bolsa de Torontal', kind: 'Bolsa de recursos e bancos', country: 'Folhabordo', desc: 'Forte em mineração, petróleo e bancos. Muito ligada à economia de Techvânia.' },
  BSMA: { code: 'BSMA', name: 'Bolsa de Solmaya', kind: 'Bolsa de empresas solmaianas', country: 'Solmaya', desc: 'Telecomunicações, cimento e consumo. Sensível ao comércio com Techvânia.' },
  BAND: { code: 'BAND', name: 'Bolsa Andina', kind: 'Bolsa de mineração e energia', country: 'Andelina', desc: 'Cobre, minérios e petróleo da cordilheira. Os preços das commodities movem tudo.' },
  BPRA: { code: 'BPRA', name: 'Bolsa do Prata', kind: 'Bolsa de agro e tecnologia', country: 'Pampária', desc: 'Grãos, carne e uma cena de tecnologia em crescimento. Câmbio muito volátil.' },
  BFDX: { code: 'BFDX', name: 'Bolsa de Fiordelux', kind: 'Bolsa de finanças e energia', country: 'Aurora', desc: 'Uma das bolsas mais antigas do planeta. Negocia em Libra Boreal.' },
  BFER: { code: 'BFER', name: 'Bolsa de Ferroburgo', kind: 'Bolsa industrial', country: 'Ferromark', desc: 'Indústria pesada, carros e bancos. Negocia em Euro Valoriano.' },
  BMIL: { code: 'BMIL', name: 'Bolsa de Milânia', kind: 'Bolsa de moda, carros e energia', country: 'Adriática', desc: 'Moda, carros esportivos e energia, em Euro Valoriano.' },
  BMAD: { code: 'BMAD', name: 'Bolsa de Madrigal', kind: 'Bolsa de bancos e varejo', country: 'Castelasol', desc: 'Bancos globais e grandes redes de moda, em Euro Valoriano.' },
  BALP: { code: 'BALP', name: 'Bolsa Alpina', kind: 'Bolsa de alimentos e farmácia', country: 'Alpina', desc: 'Empresas estáveis de alimentos, remédios e bancos privados.' },
  BNOR: { code: 'BNOR', name: 'Bolsa Nórdica', kind: 'Bolsa de energia e tecnologia', country: 'Nórdia Azul e Fiordária', desc: 'Energia limpa, música digital e saúde, no extremo norte.' },
  BTUN: { code: 'BTUN', name: 'Bolsa de Moscólia', kind: 'Bolsa de gás e petróleo', country: 'Tundrália', desc: 'Dominada por gás, petróleo e bancos estatais. Risco político alto.' },
  BANA: { code: 'BANA', name: 'Bolsa de Bósforo', kind: 'Bolsa entre dois continentes', country: 'Anatólica', desc: 'Telecom, bancos e varejo, com moeda muito volátil.' },
  BNIL: { code: 'BNIL', name: 'Bolsa de Nilópolis', kind: 'Bolsa de bancos e construção', country: 'Nilária', desc: 'Bancos e construção, às margens do grande rio.' },
  BSAV: { code: 'BSAV', name: 'Bolsa de Lagosul', kind: 'Bolsa de cimento e telecom', country: 'Savana Dourada', desc: 'A maior bolsa da savana: cimento, bancos e telecomunicações.' },
  BCAB: { code: 'BCAB', name: 'Bolsa de Cabo Tormenta', kind: 'Bolsa de mineração e mídia', country: 'Montesul', desc: 'Mineração, mídia e bancos, na ponta sul do continente.' },
  BDUN: { code: 'BDUN', name: 'Bolsa de Oásis Dourado', kind: 'Bolsa de petróleo e turismo', country: 'Dunária', desc: 'Petróleo, aviação e turismo de luxo, em Euro Valoriano.' },
  BMOM: { code: 'BMOM', name: 'Bolsa de Mombaia', kind: 'Bolsa de indústria e tecnologia', country: 'Índaro', desc: 'Grandes conglomerados, tecnologia e carros de um país gigante.' },
  BXAN: { code: 'BXAN', name: 'Bolsa de Xangal', kind: 'Bolsa de comércio e bancos', country: 'Estepária', desc: 'Comércio eletrônico, bancos e indústria, em Iene Zefírio.' },
  BPFR: { code: 'BPFR', name: 'Bolsa de Porto Fragrante', kind: 'Bolsa internacional de tecnologia e finanças', country: 'Estepária', desc: 'Porta de entrada do dinheiro do mundo para o Leste.' },
  BSEL: { code: 'BSEL', name: 'Bolsa de Selúnia', kind: 'Bolsa de eletrônicos e carros', country: 'Lunária', desc: 'Eletrônicos, baterias e carros de uma ilha tecnológica.' },
  BPOR: { code: 'BPOR', name: 'Bolsa de Portomar', kind: 'Bolsa de logística e bancos', country: 'Portomar', desc: 'Uma cidade-estado que vive de porto, bancos e comércio.' },
  BCOR: { code: 'BCOR', name: 'Bolsa de Baía Azul', kind: 'Bolsa de mineração e bancos', country: 'Ilhas Coral', desc: 'Mineração de ferro e bancos sólidos, em Iene Zefírio.' },
  BAGI: { code: 'BAGI', name: 'Bolsa de Pertina', kind: 'Bolsa de minérios', country: 'Ilhas Coral', desc: 'Ferro e ouro do oeste das Ilhas Coral.' },
  BTAI: { code: 'BTAI', name: 'Bolsa de Taipeia', kind: 'Bolsa de chips', country: 'Ilha Chip', desc: 'Concentra as fabricantes de chips que movem a tecnologia do mundo.' },
  BASE: { code: 'BASE', name: 'Bolsa do Sudeste Insular', kind: 'Bolsa de países em crescimento', country: 'Insulíndia, Lótuslândia, Malaquita, Mekongária, Ilhas Pérola', desc: 'Países jovens e em rápido crescimento: mais retorno possível, mais risco.' },
  BEST: { code: 'BEST', name: 'Bolsa de Astânia', kind: 'Bolsa de energia e urânio', country: 'Estepolândia', desc: 'Urânio, petróleo e grãos da grande estepe.' },
};

const co = (name: string, ticker: string, sector: string): AtlasCompany => ({ name, ticker, sector });

/** Cidades do Planeta Lume. Longitude/latitude seguem a geografia do nosso mundo. */
export const CITIES: AtlasCity[] = [
  // ---------- Solara ----------
  { id: 'porto-solar', name: 'Porto Solar', country: 'República de Solara', lon: -43.2, lat: -22.9, exch: 'BSOL', market: 'BR', companies: [], assets: ['ENRG3', 'BNCO4', 'AGRO3', 'TECH3'], hub: 'solara' },
  { id: 'sampa-solar', name: 'Sampa Solar', country: 'República de Solara', lon: -46.6, lat: -23.6, exch: 'BSOL', market: 'BR', companies: [co('Itaúsol Holding', 'ITSO4', 'Financeiro')], assets: ['IBOV11', 'IWIN3'] },
  { id: 'capital-planalto', name: 'Capital do Planalto', country: 'República de Solara', lon: -47.9, lat: -15.8, exch: 'BSOL', market: 'BR', companies: [co('Banco do Planalto', 'BDPL3', 'Financeiro')], assets: [] },
  { id: 'porto-bahia', name: 'Porto Bahia', country: 'República de Solara', lon: -38.5, lat: -13, exch: 'BSOL', market: 'BR', companies: [co('Braskemsol Petroquímica', 'BRKS3', 'Indústria')], assets: [] },
  { id: 'recifal', name: 'Recifal', country: 'República de Solara', lon: -34.9, lat: -8.1, exch: 'BSOL', market: 'BR', companies: [co('Vivosol Telecom', 'VIVS3', 'Telecomunicações')], assets: [] },
  { id: 'manaos-verde', name: 'Manaós Verde', country: 'República de Solara', lon: -60, lat: -3.1, exch: 'BSOL', market: 'BR', companies: [co('Naturasol Cosméticos', 'NTRS3', 'Consumo')], assets: [] },
  { id: 'porto-sul', name: 'Porto Sul', country: 'República de Solara', lon: -51.2, lat: -30, exch: 'BSOL', market: 'BR', companies: [co('Gerdaul Aço', 'GRDL3', 'Indústria')], assets: [] },
  { id: 'belo-minerio', name: 'Belo Minério', country: 'República de Solara', lon: -43.9, lat: -19.9, exch: 'BSOL', market: 'BR', companies: [co('Cemigsol Energia', 'CMGS3', 'Energia')], assets: [] },
  { id: 'forte-sol', name: 'Forte Sol', country: 'República de Solara', lon: -38.5, lat: -3.7, exch: 'BSOL', market: 'BR', companies: [co('Grendena Calçados', 'GRDN3', 'Consumo')], assets: [] },
  { id: 'curitaba', name: 'Curitaba', country: 'República de Solara', lon: -49.3, lat: -25.4, exch: 'BSOL', market: 'BR', companies: [co('Klabinsol Papel e Celulose', 'KLBS3', 'Indústria')], assets: [] },
  { id: 'goianola', name: 'Goianola', country: 'República de Solara', lon: -49.3, lat: -16.7, exch: 'BSOL', market: 'BR', companies: [co('JBSol Frigoríficos', 'JBSL3', 'Agronegócio')], assets: [] },
  // ---------- Techvânia ----------
  { id: 'nova-silicio', name: 'Nova Silício', country: 'Federação de Techvânia', lon: -74, lat: 40.7, exch: 'BCN', market: 'EUA', companies: [], assets: ['CLDM', 'BURG', 'SP5X', 'IDSP', 'IDDJ'], hub: 'techvania' },
  { id: 'baia-silicio', name: 'Baía do Silício', country: 'Federação de Techvânia', lon: -122.4, lat: 37.8, exch: 'BTT', market: 'EUA', companies: [co('TechVidea', 'TCVD', 'Semicondutores')], assets: ['NQTX', 'IDNQ'] },
  { id: 'cupertina', name: 'Cupertina', country: 'Federação de Techvânia', lon: -122, lat: 37.3, exch: 'BTT', market: 'EUA', companies: [co('Appel Inc.', 'APPL', 'Eletrônicos')], assets: [] },
  { id: 'seatela', name: 'Seatela', country: 'Federação de Techvânia', lon: -122.3, lat: 47.6, exch: 'BTT', market: 'EUA', companies: [co('SoftTware', 'SFTW', 'Software')], assets: [] },
  { id: 'austinia', name: 'Austínia', country: 'Federação de Techvânia', lon: -97.7, lat: 30.3, exch: 'BTT', market: 'EUA', companies: [co('Dellta Computadores', 'DELT', 'Computadores')], assets: [] },
  { id: 'chicagoal', name: 'Chicagoal', country: 'Federação de Techvânia', lon: -87.6, lat: 41.9, exch: 'BCN', market: 'EUA', companies: [co('Boeinga Aeronaves', 'BOEG', 'Aeroespacial')], assets: [] },
  { id: 'miamar', name: 'Miamar', country: 'Federação de Techvânia', lon: -80.2, lat: 25.8, exch: 'BCN', market: 'EUA', companies: [co('Carnivalia Cruzeiros', 'CRNV', 'Turismo')], assets: [] },
  { id: 'los-anjos', name: 'Los Anjos', country: 'Federação de Techvânia', lon: -118.2, lat: 34, exch: 'BCN', market: 'EUA', companies: [co('Disneyal Entretenimento', 'DSNL', 'Mídia')], assets: [] },
  { id: 'bostonia', name: 'Bostônia', country: 'Federação de Techvânia', lon: -71.1, lat: 42.4, exch: 'BTT', market: 'EUA', companies: [co('Modernia Biotech', 'MDRN', 'Saúde')], assets: [] },
  { id: 'houstonia', name: 'Houstônia', country: 'Federação de Techvânia', lon: -95.4, lat: 29.8, exch: 'BCN', market: 'EUA', companies: [co('Exxonia Petróleo', 'EXXN', 'Energia')], assets: [] },
  { id: 'capital-federal', name: 'Capital Federal', country: 'Federação de Techvânia', lon: -77, lat: 38.9, exch: 'BCN', market: 'EUA', companies: [co('Fedexpress Logística', 'FDXP', 'Logística')], assets: [] },
  // ---------- Folhabordo, Solmaya e América do Sul ----------
  { id: 'torontal', name: 'Torontal', country: 'Domínio de Folhabordo', lon: -79.4, lat: 43.7, exch: 'BFOL', market: 'EUA', companies: [co('Banco Real de Folhabordo', 'RBFB', 'Financeiro')], assets: [] },
  { id: 'montreal-azul', name: 'Montreal Azul', country: 'Domínio de Folhabordo', lon: -73.6, lat: 45.5, exch: 'BFOL', market: 'EUA', companies: [co('Bombardia Aeronaves', 'BMBD', 'Aeroespacial')], assets: [] },
  { id: 'cidade-solmaya', name: 'Cidade Solmaya', country: 'Solmaya', lon: -99.1, lat: 19.4, exch: 'BSMA', market: 'EUA', companies: [co('Aztecamóvil Telecom', 'AZTM', 'Telecomunicações')], assets: [] },
  { id: 'monterreal', name: 'Monterreal', country: 'Solmaya', lon: -100.3, lat: 25.7, exch: 'BSMA', market: 'EUA', companies: [co('Cemexa Cimentos', 'CMXA', 'Construção')], assets: [] },
  { id: 'rio-esmeralda', name: 'Rio Esmeralda', country: 'Federação de Verdejo', lon: -75.6, lat: 6.2, exch: 'BAND', market: 'EUA', companies: [co('BioFloresta', 'BIOF3', 'Bioeconomia')], assets: ['AGRO3'], hub: 'verdejo' },
  { id: 'bogotalia', name: 'Bogotália', country: 'Federação de Verdejo', lon: -74.1, lat: 4.7, exch: 'BAND', market: 'EUA', companies: [co('Ecopetrolia', 'ECOP', 'Energia')], assets: [] },
  { id: 'lumiar', name: 'Lumiar', country: 'Altiplana', lon: -77, lat: -12, exch: 'BAND', market: 'EUA', companies: [co('Buenaventurra Minas', 'BVNT', 'Mineração')], assets: [] },
  { id: 'andelino', name: 'Andelino', country: 'Andelina', lon: -70.7, lat: -33.4, exch: 'BAND', market: 'EUA', companies: [co('Codelca Cobre', 'CDLC', 'Mineração')], assets: [] },
  { id: 'porto-prata', name: 'Porto Prata', country: 'Pampária', lon: -58.4, lat: -34.6, exch: 'BPRA', market: 'EUA', companies: [co('Mercado Livrio', 'MLVR', 'Comércio eletrônico')], assets: [] },
  // ---------- Valorum e Europa ----------
  { id: 'capital-valor', name: 'Capital Valor', country: 'Principado de Valorum', lon: 2.35, lat: 48.9, exch: 'BVL', market: 'EUROPA', companies: [], assets: ['LUXE', 'EU50'], hub: 'valorum' },
  { id: 'lyonesse', name: 'Lyonesse', country: 'Principado de Valorum', lon: 4.8, lat: 45.7, exch: 'BVL', market: 'EUROPA', companies: [co('Sanofiel Farmacêutica', 'SNFL', 'Saúde')], assets: [] },
  { id: 'toulousa', name: 'Toulousa', country: 'Principado de Valorum', lon: 1.4, lat: 43.6, exch: 'BVL', market: 'EUROPA', companies: [co('Airbuz Aeronáutica', 'ARBZ', 'Aeroespacial')], assets: [] },
  { id: 'ferroburgo', name: 'Ferroburgo', country: 'Ferromark', lon: 8.7, lat: 50.1, exch: 'BFER', market: 'EUROPA', companies: [co('Deutschbanc', 'DTBC', 'Financeiro')], assets: [] },
  { id: 'muniquia', name: 'Muniquia', country: 'Ferromark', lon: 11.6, lat: 48.1, exch: 'BFER', market: 'EUROPA', companies: [co('Siemons Indústria', 'SMNS', 'Indústria')], assets: [] },
  { id: 'lobosburgo', name: 'Lobosburgo', country: 'Ferromark', lon: 10.8, lat: 52.4, exch: 'BFER', market: 'EUROPA', companies: [co('Volksvagen Automóveis', 'VKVG', 'Automotivo')], assets: [] },
  { id: 'berlinda', name: 'Berlinda', country: 'Ferromark', lon: 13.4, lat: 52.5, exch: 'BFER', market: 'EUROPA', companies: [co('Zalandu Moda Online', 'ZLND', 'Varejo')], assets: [] },
  { id: 'milania', name: 'Milânia', country: 'Adriática', lon: 9.2, lat: 45.5, exch: 'BMIL', market: 'EUROPA', companies: [co('Ferrarri Automóveis', 'FRRI', 'Automotivo')], assets: [] },
  { id: 'romana', name: 'Romana', country: 'Adriática', lon: 12.5, lat: 41.9, exch: 'BMIL', market: 'EUROPA', companies: [co('Eniro Energia', 'ENIO', 'Energia')], assets: [] },
  { id: 'madrigal', name: 'Madrigal', country: 'Castelasol', lon: -3.7, lat: 40.4, exch: 'BMAD', market: 'EUROPA', companies: [co('Inditexa Moda', 'INDX', 'Varejo')], assets: [] },
  { id: 'barcelunia', name: 'Barcelúnia', country: 'Castelasol', lon: 2.2, lat: 41.4, exch: 'BMAD', market: 'EUROPA', companies: [co('Banco Santanderil', 'SNTD', 'Financeiro')], assets: [] },
  { id: 'lisbonda', name: 'Lisbonda', country: 'Lusomar', lon: -9.1, lat: 38.7, exch: 'BMAD', market: 'EUROPA', companies: [co('Galpe Energia', 'GLPE', 'Energia')], assets: [] },
  { id: 'amstelao', name: 'Amstelão', country: 'Baixa-Terra', lon: 4.9, lat: 52.4, exch: 'BFER', market: 'EUROPA', companies: [co('ASMelo Chips', 'ASMC', 'Semicondutores')], assets: [] },
  { id: 'zuriquel', name: 'Zuriquel', country: 'Alpina', lon: 8.5, lat: 47.4, exch: 'BALP', market: 'EUROPA', companies: [co('Nestlin Alimentos', 'NSTL', 'Alimentos')], assets: [] },
  { id: 'basileia', name: 'Basileia Alta', country: 'Alpina', lon: 7.6, lat: 47.6, exch: 'BALP', market: 'EUROPA', companies: [co('Rochê Farmacêutica', 'RCHE', 'Saúde')], assets: [] },
  { id: 'estocolmar', name: 'Estocolmar', country: 'Nórdia Azul', lon: 18.1, lat: 59.3, exch: 'BNOR', market: 'EUROPA', companies: [co('Spotifai Música', 'SPTF', 'Mídia')], assets: [] },
  { id: 'osla', name: 'Osla', country: 'Fiordária', lon: 10.7, lat: 59.9, exch: 'BNOR', market: 'EUROPA', companies: [co('Equinorte Energia', 'EQNR', 'Energia')], assets: [] },
  { id: 'copenhaguen', name: 'Copenhaguem', country: 'Jutlândia', lon: 12.6, lat: 55.7, exch: 'BNOR', market: 'EUROPA', companies: [co('Novo Nordisco', 'NVNO', 'Saúde')], assets: [] },
  { id: 'fiordelux', name: 'Fiordelux', country: 'Reino de Aurora', lon: -0.1, lat: 51.5, exch: 'BFDX', market: 'EUROPA', companies: [co('Shellby Petróleo', 'SHLB', 'Energia')], assets: ['UKBK', 'GRNE'], hub: 'aurora' },
  { id: 'edimburgal', name: 'Edimburgal', country: 'Reino de Aurora', lon: -3.2, lat: 55.95, exch: 'BFDX', market: 'EUROPA', companies: [co('Royal Banc of Edimburgal', 'RBED', 'Financeiro')], assets: [] },
  { id: 'manchesta', name: 'Manchesta', country: 'Reino de Aurora', lon: -2.2, lat: 53.5, exch: 'BFDX', market: 'EUROPA', companies: [co('Unilevar Consumo', 'UNLV', 'Consumo')], assets: [] },
  { id: 'dublinda', name: 'Dublinda', country: 'Esmeraldina', lon: -6.3, lat: 53.3, exch: 'BFDX', market: 'EUROPA', companies: [co('Ryanairo Aviação', 'RYNR', 'Aviação')], assets: [] },
  { id: 'moscolia', name: 'Moscólia', country: 'Federação de Tundrália', lon: 37.6, lat: 55.8, exch: 'BTUN', market: 'EUROPA', companies: [co('Gazpromsky Gás', 'GZPR', 'Energia')], assets: [] },
  { id: 'bosforo', name: 'Bósforo', country: 'Anatólica', lon: 29, lat: 41, exch: 'BANA', market: 'EUROPA', companies: [co('Turkcelo Telecom', 'TRKC', 'Telecomunicações')], assets: [] },
  // ---------- África e Oriente Médio ----------
  { id: 'nilopolis', name: 'Nilópolis', country: 'Nilária', lon: 31.2, lat: 30, exch: 'BNIL', market: 'EUROPA', companies: [co('Banco Comercial do Nilo', 'BCNL', 'Financeiro')], assets: [] },
  { id: 'lagosul', name: 'Lagosul', country: 'Savana Dourada', lon: 3.4, lat: 6.5, exch: 'BSAV', market: 'EUROPA', companies: [co('Danguta Cimentos', 'DNGT', 'Construção')], assets: [] },
  { id: 'nairoba', name: 'Nairobá', country: 'Safária', lon: 36.8, lat: -1.3, exch: 'BSAV', market: 'EUROPA', companies: [co('Safáricom Telecom', 'SFRC', 'Telecomunicações')], assets: [] },
  { id: 'ferrovale', name: 'Ferrovale', country: 'União de Montesul', lon: 28, lat: -26.2, exch: 'BCAB', market: 'EUROPA', companies: [], assets: ['MINR3', 'AUTO34'], hub: 'montesul' },
  { id: 'cabo-tormenta', name: 'Cabo Tormenta', country: 'União de Montesul', lon: 18.4, lat: -33.9, exch: 'BCAB', market: 'EUROPA', companies: [co('Naspersa Mídia', 'NSPR', 'Mídia')], assets: [] },
  { id: 'oasis-dourado', name: 'Oásis Dourado', country: 'Emirado de Dunária', lon: 46.7, lat: 24.7, exch: 'BDUN', market: 'EUROPA', companies: [co('Petro Dunas', 'PDUN', 'Petróleo')], assets: [], hub: 'dunaria' },
  { id: 'dubaial', name: 'Dubaial', country: 'Sete Dunas', lon: 55.3, lat: 25.2, exch: 'BDUN', market: 'EUROPA', companies: [co('Emiratus Aviação', 'EMRT', 'Aviação')], assets: [] },
  // ---------- Ásia ----------
  { id: 'mombaia', name: 'Mombaia', country: 'Federação de Índaro', lon: 72.9, lat: 19.1, exch: 'BMOM', market: 'ASIA', companies: [co('Reliançal Indústrias', 'RLNC', 'Conglomerado')], assets: [] },
  { id: 'bangalura', name: 'Bangalura', country: 'Federação de Índaro', lon: 77.6, lat: 13, exch: 'BMOM', market: 'ASIA', companies: [co('Infosisa Tecnologia', 'INFS', 'Software')], assets: [] },
  { id: 'nova-dili', name: 'Nova Dili', country: 'Federação de Índaro', lon: 77.2, lat: 28.6, exch: 'BMOM', market: 'ASIA', companies: [co('Tatá Motores', 'TATA', 'Automotivo')], assets: [] },
  { id: 'neo-zefiro', name: 'Neo Zéfiro', country: 'Reino de Zefíria', lon: 139.7, lat: 35.7, exch: 'BNZ', market: 'ASIA', companies: [], assets: ['ROBO', 'KAZE', 'ASIA', 'IDJP'], hub: 'nippora' },
  { id: 'osakai', name: 'Osakai', country: 'Reino de Zefíria', lon: 135.5, lat: 34.7, exch: 'BNZ', market: 'ASIA', companies: [co('Sonyo Eletrônicos', 'SNYO', 'Eletrônicos')], assets: [] },
  { id: 'quioto', name: 'Quioto Velha', country: 'Reino de Zefíria', lon: 135.8, lat: 35, exch: 'BNZ', market: 'ASIA', companies: [co('Nintendu Games', 'NTDU', 'Games')], assets: [] },
  { id: 'xangal', name: 'Xangal', country: 'República de Estepária', lon: 121.5, lat: 31.2, exch: 'BXAN', market: 'ASIA', companies: [co('Alibabá Comércio', 'ALBB', 'Comércio eletrônico')], assets: [] },
  { id: 'porto-fragrante', name: 'Porto Fragrante', country: 'República de Estepária', lon: 114.2, lat: 22.3, exch: 'BPFR', market: 'ASIA', companies: [co('Tencentro Games', 'TCNT', 'Games')], assets: [] },
  { id: 'capital-celeste', name: 'Capital Celeste', country: 'República de Estepária', lon: 116.4, lat: 39.9, exch: 'BXAN', market: 'ASIA', companies: [co('Banco Industrial Celeste', 'BICE', 'Financeiro')], assets: [] },
  { id: 'trigal', name: 'Trigal', country: 'República de Estepária', lon: 113.6, lat: 34.7, exch: 'BXAN', market: 'ASIA', companies: [co('Trigo Dourado', 'TRIG', 'Agronegócio')], assets: [], hub: 'estepia' },
  { id: 'selunia', name: 'Selúnia', country: 'Ilha de Lunária', lon: 127, lat: 37.6, exch: 'BSEL', market: 'ASIA', companies: [co('Samsun Eletrônicos', 'SMSN', 'Eletrônicos')], assets: [] },
  { id: 'porto-lunar', name: 'Porto Lunar', country: 'Ilha de Lunária', lon: 129.1, lat: 35.1, exch: 'BSEL', market: 'ASIA', companies: [co('Órbita Satélites', 'ORBT', 'Espaço')], assets: [], hub: 'lunaria' },
  { id: 'taipeia', name: 'Taipeia', country: 'Ilha Chip', lon: 121.5, lat: 25, exch: 'BTAI', market: 'ASIA', companies: [co('TSMK Semicondutores', 'TSMK', 'Semicondutores')], assets: [] },
  { id: 'manilha', name: 'Manilha', country: 'Ilhas Pérola', lon: 121, lat: 14.6, exch: 'BASE', market: 'ASIA', companies: [co('Jolibi Restaurantes', 'JLBI', 'Consumo')], assets: [] },
  { id: 'jacartum', name: 'Jacartum', country: 'Insulíndia', lon: 106.8, lat: -6.2, exch: 'BASE', market: 'ASIA', companies: [co('Banco Sunda Central', 'BSDC', 'Financeiro')], assets: [] },
  { id: 'bangcai', name: 'Bangcai', country: 'Lótuslândia', lon: 100.5, lat: 13.8, exch: 'BASE', market: 'ASIA', companies: [co('Pettetê Petróleo', 'PTTP', 'Energia')], assets: [] },
  { id: 'kuala-lumar', name: 'Kuala Lumar', country: 'Malaquita', lon: 101.7, lat: 3.1, exch: 'BASE', market: 'ASIA', companies: [co('Petronasa Energia', 'PTNS', 'Energia')], assets: [] },
  { id: 'hanova', name: 'Hanova', country: 'Mekongária', lon: 105.8, lat: 21, exch: 'BASE', market: 'ASIA', companies: [co('Vinfasta Motores', 'VNFS', 'Automotivo')], assets: [] },
  { id: 'portomar', name: 'Portomar', country: 'Cidade-Estado de Portomar', lon: 103.8, lat: 1.35, exch: 'BPOR', market: 'ASIA', companies: [co('Contêiner Global', 'CONT', 'Logística'), co('Banco Marítimo', 'BMAR', 'Financeiro')], assets: ['IWIN3'], hub: 'portomar' },
  { id: 'astania', name: 'Astânia', country: 'Estepolândia', lon: 76.9, lat: 43.2, exch: 'BEST', market: 'ASIA', companies: [co('Kazatomo Urânio', 'KZTM', 'Energia')], assets: [] },
  // ---------- Oceania ----------
  { id: 'baia-azul', name: 'Baía Azul', country: 'Ilhas Coral', lon: 151.2, lat: -33.9, exch: 'BCOR', market: 'ASIA', companies: [co('Commonwealtz Banco', 'CMWZ', 'Financeiro')], assets: ['SHOP11', 'LOGI11'], hub: 'coral' },
  { id: 'melbornia', name: 'Melbornia', country: 'Ilhas Coral', lon: 145, lat: -37.8, exch: 'BCOR', market: 'ASIA', companies: [co('BHPeak Mineração', 'BHPK', 'Mineração')], assets: [] },
  { id: 'pertina', name: 'Pertina', country: 'Ilhas Coral', lon: 115.9, lat: -31.9, exch: 'BAGI', market: 'ASIA', companies: [co('Fortescuê Ferro', 'FTSQ', 'Mineração')], assets: [] },
  { id: 'oclandia', name: 'Oclândia', country: 'Ilhas Kiwi', lon: 174.8, lat: -36.8, exch: 'BCOR', market: 'ASIA', companies: [co('Fontterra Laticínios', 'FTRA', 'Alimentos')], assets: [] },
];

// ---------- mais empresas em todas as cidades (o radar do Lume compara as bolsas de cada lugar) ----------
const SECTOR_POOL = ['Financeiro', 'Energia', 'Consumo', 'Tecnologia', 'Saúde', 'Indústria', 'Telecomunicações', 'Logística', 'Agronegócio', 'Construção', 'Varejo', 'Mineração', 'Alimentos', 'Mídia'];
const NAME_TPL: Record<string, ((s: string, c: string) => string)[]> = {
  Financeiro: [(s) => `Banco ${s}`, (s) => `${s} Capital`, (_s, c) => `Caixa ${c}`],
  Energia: [(s) => `Petro${s}`, (s) => `${s} Energia`, (s) => `Volt ${s}`],
  Consumo: [(s) => `Super ${s}`, (s) => `${s} Marcas`, (s) => `Casa ${s}`],
  Tecnologia: [(s) => `${s}Tech`, (s) => `Nuvem ${s}`, (s) => `Digi${s}`],
  Saúde: [(s) => `${s} Saúde`, (s) => `Lab ${s}`, (s) => `Clínicas ${s}`],
  Indústria: [(s) => `${s} Industrial`, (s) => `Aço ${s}`, (s) => `Metal ${s}`],
  Telecomunicações: [(s) => `Tele${s}`, (s) => `${s} Conecta`, (s) => `Fibra ${s}`],
  Logística: [(s) => `${s} Log`, (s) => `Transportes ${s}`, (s) => `Porto ${s}`],
  Agronegócio: [(s) => `Agro${s}`, (s) => `${s} Grãos`, (s) => `Fazendas ${s}`],
  Construção: [(s) => `${s} Obras`, (s) => `Cimento ${s}`, (s) => `Lar ${s}`],
  Varejo: [(s) => `Magazine ${s}`, (s) => `Lojas ${s}`, (s) => `${s} Mall`],
  Mineração: [(s) => `Mina${s}`, (s) => `${s} Minérios`, (s) => `Ferro ${s}`],
  Alimentos: [(s) => `${s} Foods`, (s) => `Sabor ${s}`, (s) => `Padarias ${s}`],
  Mídia: [(s) => `${s} Studios`, (s) => `TV ${s}`, (s) => `${s} Play`],
};
const hashS = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
{
  const used = new Set(CITIES.flatMap((c) => c.companies.map((x) => x.ticker)));
  const letters = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z]/g, '').toUpperCase();
  for (const city of CITIES) {
    const h = hashS(city.id);
    const stem = city.name.split(' ').slice(-1)[0];
    const have = new Set(city.companies.map((x) => x.sector));
    const picks: string[] = [];
    for (let k = 0; picks.length < 2 && k < SECTOR_POOL.length; k++) {
      const sec = SECTOR_POOL[(h + k * 5) % SECTOR_POOL.length];
      if (!have.has(sec) && !picks.includes(sec)) picks.push(sec);
    }
    picks.forEach((sec, i) => {
      const tpl = NAME_TPL[sec][(h >>> (3 + i)) % 3];
      const name = tpl(stem, city.name);
      let base = letters(name).slice(0, 4).padEnd(4, 'X');
      let n = 5 + ((h + i) % 5);
      let ticker = `${base}${n}`;
      while (used.has(ticker)) {
        n = n >= 9 ? 5 : n + 1;
        if (used.has(`${base}${n}`)) base = base.slice(0, 3) + String.fromCharCode(65 + ((h + n) % 26));
        ticker = `${base}${n}`;
      }
      used.add(ticker);
      city.companies.push({ name, ticker, sector: sec });
    });
  }
}

export const CITY_MAP = Object.fromEntries(CITIES.map((c) => [c.id, c])) as Record<string, AtlasCity>;

// ---------- ativos gerados das empresas das cidades ----------
const SECTOR: Record<string, { vol: number; div: number; risk: 'baixo' | 'médio' | 'alto'; blurb: string }> = {
  Financeiro: { vol: 0.015, div: 0.055, risk: 'médio', blurb: 'Lucra com juros e serviços financeiros; costuma pagar dividendos.' },
  Energia: { vol: 0.019, div: 0.06, risk: 'médio', blurb: 'Vive do preço da energia e do petróleo no mundo.' },
  Mineração: { vol: 0.024, div: 0.05, risk: 'alto', blurb: 'Depende do preço dos minérios, que oscila bastante.' },
  Indústria: { vol: 0.018, div: 0.035, risk: 'médio', blurb: 'Fabrica insumos e máquinas; acompanha o ciclo da economia.' },
  Telecomunicações: { vol: 0.012, div: 0.05, risk: 'baixo', blurb: 'Receita recorrente de assinaturas: oscila menos.' },
  Consumo: { vol: 0.016, div: 0.03, risk: 'médio', blurb: 'Vende ao consumidor: depende da renda das famílias.' },
  Varejo: { vol: 0.022, div: 0.02, risk: 'alto', blurb: 'Lojas e vendas online: sensível a juros e tendências.' },
  Agronegócio: { vol: 0.02, div: 0.04, risk: 'médio', blurb: 'Produz e exporta alimentos; ganha com moeda local fraca.' },
  Semicondutores: { vol: 0.03, div: 0.005, risk: 'alto', blurb: 'Chips movem celulares, carros e IA: alto crescimento e alto risco.' },
  Software: { vol: 0.022, div: 0.008, risk: 'médio', blurb: 'Vende programas e serviços na nuvem para empresas do mundo todo.' },
  Eletrônicos: { vol: 0.021, div: 0.012, risk: 'médio', blurb: 'Aparelhos e componentes vendidos globalmente.' },
  Computadores: { vol: 0.02, div: 0.015, risk: 'médio', blurb: 'Computadores e servidores para casas e empresas.' },
  Aeroespacial: { vol: 0.02, div: 0.01, risk: 'médio', blurb: 'Aviões e defesa: contratos longos e poucos concorrentes.' },
  Turismo: { vol: 0.027, div: 0.0, risk: 'alto', blurb: 'Sobe com viagens e desaba em crises.' },
  Aviação: { vol: 0.026, div: 0.0, risk: 'alto', blurb: 'Muito sensível ao petróleo e ao turismo.' },
  Mídia: { vol: 0.022, div: 0.01, risk: 'médio', blurb: 'Filmes, música e streaming: depende de sucessos e assinantes.' },
  Saúde: { vol: 0.014, div: 0.025, risk: 'baixo', blurb: 'Remédios e tratamentos: demanda estável mesmo em crises.' },
  Logística: { vol: 0.016, div: 0.03, risk: 'médio', blurb: 'Leva mercadorias e encomendas pelo mundo.' },
  Construção: { vol: 0.019, div: 0.035, risk: 'médio', blurb: 'Cimento e obras: depende de crédito e crescimento.' },
  Automotivo: { vol: 0.024, div: 0.02, risk: 'alto', blurb: 'Carros e baterias: ciclos de venda e concorrência forte.' },
  Alimentos: { vol: 0.011, div: 0.035, risk: 'baixo', blurb: 'Comida todo mundo compra: oscila pouco.' },
  Games: { vol: 0.03, div: 0.005, risk: 'alto', blurb: 'Vive de lançamentos: um sucesso muda tudo.' },
  'Comércio eletrônico': { vol: 0.028, div: 0.0, risk: 'alto', blurb: 'Vende pela internet: cresce rápido, com margens apertadas.' },
  Petróleo: { vol: 0.022, div: 0.07, risk: 'alto', blurb: 'Preço do barril comanda o resultado.' },
  Bioeconomia: { vol: 0.02, div: 0.01, risk: 'médio', blurb: 'Negócios sustentáveis da floresta.' },
  Conglomerado: { vol: 0.02, div: 0.025, risk: 'médio', blurb: 'Atua em muitos setores ao mesmo tempo.' },
  Espaço: { vol: 0.035, div: 0.0, risk: 'alto', blurb: 'Satélites e foguetes: potencial enorme e risco enorme.' },
};
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const PRICE: Record<Market, [number, number]> = { BR: [9, 80], EUA: [30, 400], EUROPA: [15, 320], ASIA: [1300, 9000] };

function makeAsset(c: AtlasCompany, city: AtlasCity): AssetDef {
  const sp = SECTOR[c.sector] ?? SECTOR.Indústria;
  const h = hash(c.ticker);
  const [lo, hi] = PRICE[city.market];
  const base = lo + ((h % 1000) / 1000) * (hi - lo);
  const currency = city.market === 'BR' ? 'BRL' : city.market === 'EUA' ? 'USD' : city.market === 'ASIA' ? 'JPY' : city.exch === 'BFDX' ? 'GBP' : 'EUR';
  const ex = WORLD_EXCHANGES[city.exch];
  return {
    id: c.ticker,
    ticker: c.ticker,
    name: c.name,
    kind: 'acao',
    market: city.market,
    sector: c.sector,
    currency,
    basePrice: Math.round(base * 100) / 100,
    volatility: sp.vol,
    drift: 0.0003,
    dividendYield: sp.div,
    risk: sp.risk,
    description: `Empresa fictícia de ${c.sector.toLowerCase()} de ${city.name} (${city.country}), listada na ${ex?.name ?? 'bolsa local'}. ${sp.blurb}`,
  };
}

export const WORLD_ASSETS: AssetDef[] = CITIES.flatMap((city) => city.companies.map((c) => makeAsset(c, city)));
/** bolsa onde cada empresa nova é negociada */
export const WORLD_EXCHANGE_OF: Record<string, string> = Object.fromEntries(CITIES.flatMap((city) => city.companies.map((c) => [c.ticker, city.exch])));
/** cidade-sede de cada empresa */
export const CITY_OF_ASSET: Record<string, string> = Object.fromEntries(CITIES.flatMap((city) => [...city.companies.map((c) => c.ticker), ...city.assets].map((a) => [a, city.id])));

/** Ciclo econômico de cada cidade: ora aquece, ora esfria (por isso a melhor oportunidade muda de lugar ao longo dos dias). */
export const cityPulse = (cityId: string | undefined, day: number): number => {
  if (!cityId) return 0;
  const h = hashS(cityId);
  const p1 = (h % 628) / 100;
  const p2 = ((h >>> 5) % 628) / 100;
  return 0.0032 * (0.6 * Math.sin(day / 8 + p1) + 0.4 * Math.sin(day / 21 + p2));
};
