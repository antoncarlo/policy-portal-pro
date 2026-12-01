// Condizioni fisse delle fideiussioni VIES, usate dalla creazione delle pratiche
// e dal controllo finale prima dell'invio: un solo punto di verità.

/** Importo garantito (massimale della fideiussione), distinto dal premio di polizza. */
export const VIES_GUARANTEED_AMOUNT = 50000;
/**
 * Premio fisso di polizza, scomposto come nella "Liquidazione del premio" delle bozze della compagnia (Markel, bozza
 * 1514223 del 9/11/2026): premio netto € 1.616,16 + accessori € 161,62 (10% del netto) + diritti di emissione € 0,00 =
 * imponibile € 1.777,78; + imposte € 222,22 (imposta sulle assicurazioni del ramo cauzioni, 12,5% dell'imponibile) =
 * premio finito € 2.000,00.
 */
export const VIES_PREMIUM_GROSS = 2000;
export const VIES_PREMIUM_TAX_RATE = 0.125;
export const VIES_PREMIUM_TAXABLE = Math.round((VIES_PREMIUM_GROSS / (1 + VIES_PREMIUM_TAX_RATE)) * 100) / 100;
export const VIES_PREMIUM_TAXES = Math.round((VIES_PREMIUM_GROSS - VIES_PREMIUM_TAXABLE) * 100) / 100;
export const VIES_PREMIUM_NET = 1616.16;
export const VIES_PREMIUM_FEES = 0;
export const VIES_PREMIUM_ACCESSORIES = Math.round((VIES_PREMIUM_TAXABLE - VIES_PREMIUM_NET - VIES_PREMIUM_FEES) * 100) / 100;
export const VIES_DURATION_MONTHS = 36;
/** La compagnia che rilascia le fideiussioni VIES (frontespizio delle bozze: "Rilasciata da MARKEL INSURANCE SE, STABILIMENTO IN SPAGNA"). */
export const VIES_INSURER = "Markel Insurance SE, Stabilimento in Spagna";
/**
 * Compensi dell'intermediario Italy4VAT S.r.l. indicati nel MUP (Sezione V e incarico di consulenza), comunicati il
 * 9/11/2026: nessun onorario di consulenza a carico del cliente e nessuna commissione inclusa nel premio.
 */
export const VIES_CONSULTING_FEE = 0;
export const VIES_INTERMEDIARY_COMMISSION_PERCENTAGE = 0;
/** Luogo di firma dei documenti: la sede del rappresentante fiscale che firma con procura e dell'intermediario (Roma). */
export const VIES_SIGNING_PLACE = "Roma";
/**
 * Il MUP di Italy4VAT (le costanti qui sopra) vale per i lotti del rappresentante fiscale SE&SE Auditors & Chartered
 * Accountants S.p.A. STP, collegato a Italy4VAT (Sezione III del MUP). Tutti gli altri rappresentanti hanno il MUP in
 * cui distribuisce direttamente Tecno Advance MGA Broker, senza altri intermediari (deciso dal titolare l'1/12/2026).
 */
export const VIES_ITALY4VAT_REPRESENTATIVE_TAX_CODE = "13489331002";
/** Compensi di Tecno Advance MGA Broker nel suo MUP: onorario di consulenza € 300 e commissione del 6% del premio (30/11/2026). */
export const VIES_TECNO_CONSULTING_FEE = 300;
export const VIES_TECNO_COMMISSION_PERCENTAGE = 6;
export const VIES_MAX_PRACTICES_PER_SHEET = 20;

/**
 * Modalità prova: true consente di creare (e inviare) più pratiche VIES per la stessa
 * società, per ripetere le prove sugli stessi file; la pagina VIES lo segnala con un avviso.
 * In uso reale resta false: una società già presente nel portale, caricata da chiunque,
 * blocca la riga al caricamento e al controllo finale prima dell'invio.
 */
export const VIES_ALLOW_DUPLICATE_PRACTICES = false;
