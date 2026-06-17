import { PrismaClient, BankType, ScrapeType, InstrumentType, FeeUnit } from '@prisma/client';
const prisma = new PrismaClient();

const BANKS = [
  { slug:'commercial-bank-ethiopia',   name:'Commercial Bank of Ethiopia',   shortCode:'CBE', bankType:'state_owned'  as BankType, scrapeUrl:'https://www.combanketh.et/en/exchange-rate',            scrapeType:'html_table' as ScrapeType },
  { slug:'development-bank-ethiopia',  name:'Development Bank of Ethiopia',  shortCode:'DBE', bankType:'state_owned'  as BankType, scrapeUrl:null,                                                      scrapeType:'manual'     as ScrapeType },
  { slug:'awash-bank',                 name:'Awash Bank S.C.',               shortCode:'AWB', bankType:'private'      as BankType, scrapeUrl:'https://awashbank.com/exchange-rate/',                   scrapeType:'html_table' as ScrapeType },
  { slug:'dashen-bank',                name:'Dashen Bank S.C.',              shortCode:'DSH', bankType:'private'      as BankType, scrapeUrl:'https://www.dashenbank.com/exchange-rate',               scrapeType:'html_table' as ScrapeType },
  { slug:'bank-of-abyssinia',          name:'Bank of Abyssinia S.C.',        shortCode:'BOA', bankType:'private'      as BankType, scrapeUrl:'https://www.bankofabyssinia.com/exchange-rate/',         scrapeType:'html_table' as ScrapeType },
  { slug:'wegagen-bank',               name:'Wegagen Bank S.C.',             shortCode:'WGB', bankType:'private'      as BankType, scrapeUrl:'https://www.wegagenbank.com/exchange-rate',              scrapeType:'html_table' as ScrapeType },
  { slug:'united-bank',                name:'United Bank S.C.',              shortCode:'UNB', bankType:'private'      as BankType, scrapeUrl:'https://www.unitedbank.com.et/exchange-rate',            scrapeType:'html_table' as ScrapeType },
  { slug:'nib-international-bank',     name:'Nib International Bank S.C.',   shortCode:'NIB', bankType:'private'      as BankType, scrapeUrl:'https://www.nibbank.com/exchange-rate',                 scrapeType:'html_table' as ScrapeType },
  { slug:'lion-international-bank',    name:'Lion International Bank S.C.',  shortCode:'LIB', bankType:'private'      as BankType, scrapeUrl:'https://www.lionbank.com/exchange-rate',                scrapeType:'html_table' as ScrapeType },
  { slug:'cooperative-bank-oromia',    name:'Cooperative Bank of Oromia',    shortCode:'CBO', bankType:'cooperative'  as BankType, scrapeUrl:'https://www.coopbankoromia.com.et/exchange-rate/',      scrapeType:'html_table' as ScrapeType },
  { slug:'oromia-international-bank',  name:'Oromia International Bank S.C.',shortCode:'OIB', bankType:'private'      as BankType, scrapeUrl:'https://www.oromiainternationalbank.com/exchange-rate', scrapeType:'html_table' as ScrapeType },
  { slug:'berhan-bank',                name:'Berhan Bank S.C.',              shortCode:'BRH', bankType:'private'      as BankType, scrapeUrl:null, scrapeType:'manual' as ScrapeType },
  { slug:'bunna-international-bank',   name:'Bunna International Bank S.C.', shortCode:'BNA', bankType:'private'      as BankType, scrapeUrl:null, scrapeType:'manual' as ScrapeType },
  { slug:'abay-bank',                  name:'Abay Bank S.C.',                shortCode:'ABY', bankType:'private'      as BankType, scrapeUrl:null, scrapeType:'manual' as ScrapeType },
  { slug:'addis-international-bank',   name:'Addis International Bank S.C.', shortCode:'AIB', bankType:'private'      as BankType, scrapeUrl:null, scrapeType:'manual' as ScrapeType },
  { slug:'debub-global-bank',          name:'Debub Global Bank S.C.',        shortCode:'DGB', bankType:'private'      as BankType, scrapeUrl:null, scrapeType:'manual' as ScrapeType },
  { slug:'enat-bank',                  name:'Enat Bank S.C.',                shortCode:'ENT', bankType:'private'      as BankType, scrapeUrl:null, scrapeType:'manual' as ScrapeType },
  { slug:'zamzam-bank',                name:'ZamZam Bank S.C.',              shortCode:'ZZB', bankType:'islamic'      as BankType, scrapeUrl:null, scrapeType:'manual' as ScrapeType },
  { slug:'hijra-bank',                 name:'Hijra Bank S.C.',               shortCode:'HJB', bankType:'islamic'      as BankType, scrapeUrl:null, scrapeType:'manual' as ScrapeType },
];

const CURRENCIES = [
  { code:'USD', mult:1.000 }, { code:'EUR', mult:1.085 }, { code:'GBP', mult:1.270 },
  { code:'SAR', mult:0.267 }, { code:'AED', mult:0.272 }, { code:'CNY', mult:0.138 },
];

const ESX = [
  { ticker:'CBE',    name:'Commercial Bank of Ethiopia',  type:'equity'          as InstrumentType, sector:'Banking',    listed:new Date('2024-01-15') },
  { ticker:'AWB',    name:'Awash Bank S.C.',              type:'equity'          as InstrumentType, sector:'Banking',    listed:new Date('2024-03-01') },
  { ticker:'ETHTEL', name:'Ethio Telecom',                type:'equity'          as InstrumentType, sector:'Telecom',    listed:new Date('2024-06-10') },
  { ticker:'EPACK',  name:'Ethiopian Packaging Industry', type:'equity'          as InstrumentType, sector:'Industry',   listed:new Date('2024-08-20') },
  { ticker:'ENASH',  name:'Enash Trading S.C.',           type:'equity'          as InstrumentType, sector:'Trade',      listed:new Date('2024-09-05') },
  { ticker:'NBE3Y',  name:'NBE 3-Year Treasury Bond',     type:'government_bond' as InstrumentType, sector:'Government', listed:new Date('2024-01-01'), coupon:10.5, maturity:new Date('2027-01-01') },
  { ticker:'NBE5Y',  name:'NBE 5-Year Treasury Bond',     type:'government_bond' as InstrumentType, sector:'Government', listed:new Date('2024-01-01'), coupon:11.0, maturity:new Date('2029-01-01') },
  { ticker:'CBEBD1', name:'CBE Corporate Bond Series 1',  type:'corporate_bond'  as InstrumentType, sector:'Banking',    listed:new Date('2024-04-01'), coupon:13.5, maturity:new Date('2027-04-01') },
];

async function main() {
  console.log('🌱 Seeding EthioBanks database…\n');

  // Banks
  for (const b of BANKS) {
    await prisma.bank.upsert({
      where:  { slug: b.slug },
      update: { scrapeUrl: b.scrapeUrl, scrapeType: b.scrapeType },
      create: { ...b, isActive: true },
    });
  }
  console.log(`✅ ${BANKS.length} banks`);

  // ESX securities
  for (const s of ESX) {
    await prisma.capitalMarketSecurity.upsert({
      where:  { ticker: s.ticker },
      update: {},
      create: {
        ticker: s.ticker, companyName: s.name, instrumentType: s.type,
        sector: s.sector, listedDate: s.listed, isActive: true,
        ...(s.coupon  ? { couponRate:  s.coupon  } : {}),
        ...(s.maturity? { maturityDate:s.maturity } : {}),
      },
    });
  }
  console.log(`✅ ${ESX.length} ESX securities`);

  // Sample exchange rates (today)
  const banks = await prisma.bank.findMany();
  const today = new Date(); today.setHours(0,0,0,0);
  let rateCount = 0;
  for (const bank of banks) {
    const seed = bank.shortCode.split('').reduce((a,c)=>a+c.charCodeAt(0),0);
    const variance = ((seed % 20) - 10) * 0.1;
    const base = 120.5 + variance;
    for (const cur of CURRENCIES) {
      const buy  = +(base * cur.mult - 1.6).toFixed(4);
      const sell = +(base * cur.mult + 0.4).toFixed(4);
      const mid  = +((buy+sell)/2).toFixed(4);
      const spread = +(sell-buy).toFixed(4);
      await prisma.exchangeRate.upsert({
        where:  { bankId_currencyCode_rateDate: { bankId:bank.id, currencyCode:cur.code, rateDate:today } },
        update: {},
        create: { bankId:bank.id, currencyCode:cur.code, buyingRate:buy, sellingRate:sell, midRate:mid, spread, rateDate:today, source:'manual', isVerified:true },
      });
      rateCount++;
    }
  }
  console.log(`✅ ${rateCount} exchange rates`);

  // Bank services
  for (const bank of banks) {
    const seed = bank.shortCode.split('').reduce((a,c)=>a+c.charCodeAt(0),0);
    const lcFee   = +(0.4 + (seed % 10) * 0.06).toFixed(2);
    const loanFee = +(10 + (seed % 10) * 0.5).toFixed(2);
    await prisma.bankService.upsert({
      where: { id: `lc-${bank.id}` } as any,
      update: {},
      create: { id:`lc-${bank.id}`, bankId:bank.id, serviceType:'lc_issuance', feeValue:lcFee, feeUnit:'percent' as FeeUnit, description:'LC issuance fee', effectiveDate:new Date('2024-01-01') },
    }).catch(()=>{});
    await prisma.bankService.upsert({
      where: { id: `loan-${bank.id}` } as any,
      update: {},
      create: { id:`loan-${bank.id}`, bankId:bank.id, serviceType:'loan_business', feeValue:loanFee, feeUnit:'percent' as FeeUnit, description:'Business loan rate', effectiveDate:new Date('2024-01-01') },
    }).catch(()=>{});
  }
  console.log('✅ Bank services');

  // Sample ESX prices
  const equities = await prisma.capitalMarketSecurity.findMany({ where:{ instrumentType:'equity' } });
  for (const sec of equities) {
    const seed = sec.ticker.split('').reduce((a,c)=>a+c.charCodeAt(0),0);
    const close = +(100 + (seed % 15) * 20 + Math.random()*20).toFixed(2);
    const open  = +(close * 0.98).toFixed(2);
    const high  = +(close * 1.02).toFixed(2);
    const low   = +(close * 0.97).toFixed(2);
    await prisma.marketPrice.upsert({
      where:  { securityId_priceDate:{ securityId:sec.id, priceDate:today } },
      update: {},
      create: { securityId:sec.id, priceDate:today, openPrice:open, highPrice:high, lowPrice:low, closePrice:close, volume:BigInt(50000 + seed*1000), turnover:+(close*50000).toFixed(2), changePct:+((close-open)/open*100).toFixed(4) },
    });
  }
  console.log('✅ ESX market prices');

  console.log('\n🎉 Seed complete! Run: npx vercel dev');
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
