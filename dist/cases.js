/* Editorial records. Each amount belongs to its own metric and currency. */
(() => {
  const doj = 'U.S. Department of Justice';
  const fbi = 'Federal Bureau of Investigation';
  const osc = 'Ontario Securities Commission staff';
  const treasury = 'U.S. Treasury';
  const sdny = 'https://www.justice.gov/usao-sdny/';
  const opa = 'https://www.justice.gov/archives/opa/pr/';
  const person = (name, role, stamp, note, quote, quoteBy, source) =>
    ({ name, role, stamp, note, quote, quoteBy, source });

  window.ARCHIVE_CASES = [
    {
      id: '001', title: 'FTX', subtitle: 'The missing deposits', year: 2022,
      date: '11 Nov 2022', dateLabel: 'Bankruptcy filing', sortDate: '2022-11-11',
      amount: '$8B+', metric: 'Customer funds stolen', category: 'Fraud',
      summary: 'FTX promised to safeguard customer deposits. Its founder used them to repay Alameda Research loans, make investments and fund political contributions.',
      source: 'https://www.justice.gov/archives/opa/pr/samuel-bankman-fried-sentenced-25-years-his-orchestration-multiple-fraudulent-schemes', sourceName: doj,
      people: [
        person('Sam Bankman-Fried', 'FTX founder', 'SCAM', 'A jury convicted Bankman-Fried on seven counts. In March 2024, a judge sentenced him to 25 years in prison.', 'stealing over $8 billion of his customers’ money', 'Damian Williams, U.S. Attorney'),
        person('Caroline Ellison', 'Alameda Research CEO', 'SCAM', 'Ellison led FTX’s affiliated trading firm and pleaded guilty to fraud and conspiracy charges in December 2022.', 'schemes to defraud FTX’s customers and investors', doj, sdny + 'pr/united-states-attorney-announces-extradition-ftx-founder-samuel-bankman-fried-united'),
        person('Gary Wang', 'FTX co-founder & CTO', 'SCAM', 'Wang pleaded guilty to wire fraud and three conspiracy counts in December 2022.', 'one count of wire fraud', doj, sdny + 'pr/united-states-attorney-announces-extradition-ftx-founder-samuel-bankman-fried-united'),
        person('Nishad Singh', 'FTX co-lead engineer', 'CASE FILE', 'The SEC’s complaint describes how Singh helped Alameda draw on customer funds at FTX.', 'allowed FTX customer funds to be diverted to Alameda Research', 'U.S. Securities and Exchange Commission', 'https://www.sec.gov/enforcement-litigation/litigation-releases/lr-25652'),
        person('Ryan Salame', 'FTX Digital Markets co-CEO', 'GUILTY', 'Salame pleaded guilty to political-contribution and unlicensed money-transmission conspiracies in a related prosecution.', 'an unlawful political influence campaign', 'Damian Williams, U.S. Attorney', sdny + 'pr/former-ftx-executive-ryan-salame-sentenced-90-months-prison')
      ]
    },
    {
      id: '002', title: 'OneCoin', subtitle: 'The coin without a chain', year: 2017,
      date: '25 Oct 2017', dateLabel: 'Ignatova leaves Sofia', sortDate: '2017-10-25',
      amount: '$4B+', metric: 'Investor funds raised', category: 'Fraud',
      summary: 'OneCoin sold cryptocurrency packages through a worldwide recruitment network. The company set the price itself and lacked a verifiable blockchain.',
      source: sdny + 'pr/co-founder-multibillion-dollar-cryptocurrency-scheme-onecoin-sentenced-20-years-prison', sourceName: doj,
      people: [
        person('Ruja Ignatova', 'Co-founder · charged', 'CHARGED', 'After U.S. authorities filed charges, Ignatova boarded a flight from Sofia to Athens on 25 October 2017.', 'a commercial flight from Sofia, Bulgaria, to Athens, Greece', doj),
        person('Karl Sebastian Greenwood', 'Co-founder & lead distributor', 'SCAM', 'Greenwood built the recruiting network and received a percentage of worldwide sales. A judge sentenced him to 20 years in 2023.', 'OneCoins were entirely worthless', 'Damian Williams, U.S. Attorney')
      ]
    },
    {
      id: '003', title: 'Bybit', subtitle: 'The exchange heist', year: 2025,
      date: '21 Feb 2025', dateLabel: 'Theft reported', sortDate: '2025-02-21',
      amount: '$1.5B', metric: 'Assets stolen from Bybit', category: 'Hack',
      summary: 'Attackers took roughly $1.5 billion in crypto from Bybit. Five days later the FBI attributed the theft to North Korea.',
      source: 'https://www.ic3.gov/PSA/2025/PSA250226', sourceName: fbi,
      people: [
        person('TraderTraitor', 'FBI designation · attacker', 'HACK', 'The FBI uses this name for the North Korean activity behind the theft. Its notice names no individual attacker.', 'TraderTraitor actors are proceeding rapidly', fbi),
        person('Bybit', 'Exchange · victim', 'VICTIM', 'Bybit was the exchange from which the assets were stolen.', 'from cryptocurrency exchange, Bybit', fbi)
      ]
    },
    {
      id: '004', title: 'Stake.com', subtitle: 'The casino wallet theft', year: 2023,
      date: '04 Sep 2023', dateLabel: 'Theft date', sortDate: '2023-09-04',
      amount: '$41M', metric: 'Casino assets stolen', category: 'Hack',
      summary: 'A theft at the crypto casino spanned Ethereum, BNB Smart Chain and Polygon. The FBI traced about $41 million in stolen assets and attributed the attack to Lazarus Group.',
      source: 'https://www.fbi.gov/news/press-releases/fbi-identifies-lazarus-group-cyber-actors-as-responsible-for-theft-of-41-million-from-stakecom', sourceName: fbi,
      people: [
        person('Lazarus Group', 'FBI-attributed attacker', 'HACK', 'The FBI identified the North Korean group in its public notice on 6 September 2023.', 'attributes it to the Lazarus Group', fbi),
        person('Stake.com', 'Crypto casino · victim', 'VICTIM', 'Stake.com operated the casino wallets targeted in this incident.', 'an online casino and betting platform', fbi)
      ]
    },
    {
      id: '005', title: 'Binance', subtitle: 'The compliance case', year: 2023,
      date: '21 Nov 2023', dateLabel: 'Corporate guilty plea', sortDate: '2023-11-21',
      amount: '$4.3B', metric: 'Corporate penalties', category: 'Enforcement',
      summary: 'Binance admitted to banking, money-transmission and sanctions violations in the United States. The $4.3 billion figure measures corporate penalties in the resolution.',
      source: 'https://www.justice.gov/criminal/case/united-states-v-binance-holdings-limited-dba-binancecom', sourceName: doj,
      people: [
        person('Changpeng Zhao', 'Founder · pardoned', 'PARDONED', 'Zhao admitted failing to maintain an effective anti-money-laundering program in 2023. He received a presidential pardon in October 2025.', 'Failure to maintain an effective anti-money laundering program', 'U.S. Office of the Pardon Attorney', 'https://www.justice.gov/pardon/clemency-grants-president-donald-j-trump-2025-present'),
        person('Binance Holdings', 'Corporate defendant', 'GUILTY', 'The company agreed to pay penalties and retain an independent compliance monitor.', 'retain an independent monitor', doj)
      ]
    },
    {
      id: '006', title: 'BitConnect', subtitle: 'The imaginary trading bot', year: 2018,
      date: '16 Jan 2018', dateLabel: 'Lending program closes', sortDate: '2018-01-16',
      amount: '$2.4B', metric: 'Investor funds alleged', category: 'Fraud',
      summary: 'BitConnect advertised a trading bot that could earn guaranteed returns. Promoter Glenn Arcaro admitted that new investors’ deposits went to earlier participants.',
      source: opa + 'bitconnect-founder-indicted-global-24-billion-cryptocurrency-scheme', sourceName: doj,
      people: [
        person('Satish Kumbhani', 'Founder · indicted', 'CHARGED', 'A federal grand jury charged Kumbhani in 2022. The $2.4 billion figure comes from that indictment.', 'abruptly shut down the Lending Program', 'DOJ, describing the indictment'),
        person('Glenn Arcaro', 'U.S. promoter', 'SCAM', 'Arcaro admitted earning at least $24 million from the scheme and received a 38-month sentence.', 'a textbook Ponzi scheme', doj, 'https://www.justice.gov/usao-sdca/pr/us-promoter-foreign-cryptocurrency-company-sentenced-prison-role-fraud-scheme')
      ]
    },
    {
      id: '007', title: 'Terra / Luna', subtitle: 'The broken dollar peg', year: 2022,
      date: 'May 2022', dateLabel: 'UST and LUNA collapse', sortDate: '2022-05-01',
      amount: '$40B+', metric: 'Investor losses in collapse', category: 'Fraud',
      summary: 'An undisclosed trading firm helped restore TerraUSD’s dollar peg in 2021. When the peg broke again in May 2022, UST and LUNA collapsed.',
      source: sdny + 'pr/crypto-enabled-fraudster-sentenced-orchestrating-40-billion-fraud', sourceName: doj,
      people: [
        person('Do Kwon', 'Terraform Labs co-founder', 'SCAM', 'Kwon misrepresented how the peg recovered. He pleaded guilty to fraud and conspiracy and received a 15-year sentence in December 2025.', 'mislead investors and inflate the value of Terraform’s cryptocurrencies', 'Jay Clayton, U.S. Attorney')
      ]
    },
    {
      id: '008', title: 'Celsius', subtitle: 'The withdrawal freeze', year: 2022,
      date: '12 Jun 2022', dateLabel: 'Withdrawals halted', sortDate: '2022-06-12',
      amount: '$4.7B', metric: 'Assets inaccessible at freeze', category: 'Fraud',
      summary: 'Celsius froze withdrawals with $4.7 billion of customer assets on its platform. Executives had secretly used customer deposits to help prop up the price of CEL.',
      source: sdny + 'pr/founder-celsius-sentenced-12-years-fraud-and-market-manipulation', sourceName: doj,
      people: [
        person('Alex Mashinsky', 'Founder & former CEO', 'SCAM', 'Mashinsky cleared roughly $48 million selling his own CEL. A judge sentenced him to 12 years for fraud in May 2025.', 'his customers lost billions', 'Jay Clayton, U.S. Attorney'),
        person('Roni Cohen-Pavon', 'Chief revenue officer', 'GUILTY', 'Cohen-Pavon pleaded guilty over the manipulation of CEL’s price. Prosecutors cited his private message to Mashinsky.', 'the value was fake and was based on us spending millions.', 'Roni Cohen-Pavon, quoted by DOJ')
      ]
    },
    {
      id: '009', title: 'Bitfinex', subtitle: 'The stolen bitcoin trail', year: 2016,
      date: 'Aug 2016', dateLabel: 'Exchange theft', sortDate: '2016-08-01',
      amount: '$71M', metric: 'BTC value at time of theft', category: 'Hack',
      summary: 'Ilya Lichtenstein took 119,754 bitcoin from Bitfinex, worth approximately $71 million then. He later enlisted Heather Morgan to help launder the proceeds.',
      source: 'https://www.justice.gov/usao-dc/2016-bitfinex-hack', sourceName: doj,
      amountSource: 'https://www.justice.gov/opa/press-release/file/1470186/dl',
      people: [
        person('Ilya Lichtenstein', 'Attacker', 'HACK', 'Lichtenstein admitted to the 2016 hack and received a five-year sentence for money-laundering conspiracy in 2024.', 'stole approximately 120,000 bitcoin', doj),
        person('Heather Morgan', 'Laundering co-defendant', 'GUILTY', 'The Justice Department describes Morgan’s role as helping move money after the theft.', 'to clean the money', doj),
        person('Bitfinex', 'Exchange · victim', 'VICTIM', 'The stolen bitcoin came from wallets on the exchange.', 'a virtual currency exchange named Bitfinex', doj)
      ]
    },
    {
      id: '010', title: 'Ronin', subtitle: 'The game bridge heist', year: 2022,
      date: '23 Mar 2022', dateLabel: 'Bridge theft', sortDate: '2022-03-23',
      amount: '$620M', metric: 'Approximate assets stolen', category: 'Hack',
      summary: 'The Ronin bridge connected the Axie Infinity game economy to Ethereum. U.S. investigators attributed the March theft to North Korea’s Lazarus Group.',
      source: 'https://home.treasury.gov/news/press-releases/jy0768', sourceName: treasury,
      people: [
        person('Lazarus Group', 'Attributed attacker', 'HACK', 'Treasury identified the group as responsible for the theft on 23 March. The incident became public on 29 March.', 'a DPRK state-sponsored cyber hacking group', treasury),
        person('Ronin Network', 'Bridge · victim', 'VICTIM', 'The incident affected the bridge supporting the Axie Infinity game economy.', 'a blockchain project linked to the online game Axie Infinity', treasury)
      ]
    },
    {
      id: '011', title: 'QuadrigaCX', subtitle: 'The founder’s secret trades', year: 2019,
      date: '05 Feb 2019', dateLabel: 'Creditor protection filing', sortDate: '2019-02-05',
      amount: 'C$169M', metric: 'Shortfall in Canadian dollars', category: 'Fraud',
      summary: 'Ontario investigators found that founder Gerald Cotten traded against clients using fictitious balances. The monitor identified C$46 million in assets against C$215 million owed.',
      source: 'https://www.osc.ca/quadrigacxreport/web/files/QuadrigaCX-A-Review-by-Staff-of-the-Ontario-Securities-Commission.pdf', sourceName: osc,
      people: [
        person('Gerald Cotten', 'Co-founder & CEO', 'OSC FILE', 'OSC staff attributed the collapse to his fraud. Cotten died before the platform sought creditor protection, and the findings were never tested in court.', 'Cotten spent, traded and used those assets at will.', osc)
      ]
    },
    {
      id: '012', title: 'SafeMoon', subtitle: 'The lock that wasn’t', year: 2025,
      date: '21 May 2025', dateLabel: 'Karony convicted', sortDate: '2025-05-21',
      amount: '$9M+', metric: 'Assets obtained by CEO', category: 'Fraud',
      summary: 'Buyers were told that SafeMoon’s liquidity was locked. Executives retained access, and CEO Braden John Karony used over $9 million in digital assets for his own benefit.',
      source: 'https://www.justice.gov/usao-edny/pr/ceo-digital-asset-company-safemoon-sentenced-100-months-prison-multi-million-dollar', sourceName: doj,
      people: [
        person('Braden John Karony', 'CEO', 'SCAM', 'A jury convicted Karony in May 2025. A federal judge later sentenced him to 100 months in prison.', 'stealing more than nine million dollars in digital assets', 'James C. Barnacle Jr., FBI'),
        person('Thomas Smith', 'Co-defendant · guilty plea', 'GUILTY', 'Smith pleaded guilty in February 2025 to conspiring to commit wire and securities fraud.', 'pleaded guilty in February 2025', doj),
        person('Kyle Nagy', 'Co-defendant · charged', 'CHARGED', 'The November 2023 indictment named Nagy alongside Karony and Smith.', 'Co-conspirator Kyle Nagy remains at large.', 'DOJ sentencing release, February 2026')
      ]
    },
    {
      id: '013', title: 'HyperFund', subtitle: 'The missing miners', year: 2024,
      date: '29 Jan 2024', dateLabel: 'Charges unsealed', sortDate: '2024-01-29',
      amount: '$1.89B', metric: 'Size alleged by prosecutors', category: 'Fraud',
      summary: 'HyperFund sold memberships on the promise that crypto mining would fund daily rewards. Federal prosecutors said the mining operations it described did not exist.',
      source: 'https://www.justice.gov/criminal/case/hyperfund-and-associated-cases', sourceName: doj,
      people: [
        person('Sam Lee', 'Alleged co-founder', 'CHARGED', 'Federal prosecutors charged Lee with conspiracy in connection with the membership scheme.', 'allegedly was the co-founder of HyperFund', doj),
        person('Brenda Chunga', 'Promoter · guilty plea', 'SCAM', 'Chunga admitted conspiring to commit securities fraud and wire fraud.', 'has pleaded guilty', doj),
        person('Rodney Burton', 'Promoter', 'GUILTY', 'Burton was sentenced to 32 months in July 2026 in the related money-transmission case.', '32 months of imprisonment', doj)
      ]
    },
    {
      id: '014', title: 'Bitcoin Savings & Trust', subtitle: 'Seven percent a week', year: 2012,
      date: 'Sep 2012', dateLabel: 'End of scheme period', sortDate: '2012-09-01',
      amount: '$807K', metric: 'BTC fraudulently obtained', category: 'Fraud',
      summary: 'A forum user named pirateat40 offered investors weekly interest of up to seven percent. His operation took about 146,000 bitcoin through fraud, valued at the average price during the scheme.',
      source: sdny + 'pr/texas-man-sentenced-operating-bitcoin-ponzi-scheme', sourceName: doj,
      people: [
        person('Trendon Shavers', 'Founder · pirateat40', 'SCAM', 'Shavers used new bitcoin deposits to pay existing clients and diverted funds into his own trading. He pleaded guilty to securities fraud.', 'paying back old investors with new investors’ Bitcoins', 'Preet Bharara, U.S. Attorney')
      ]
    },
    {
      id: '015', title: 'Mt. Gox', subtitle: 'The vanished bitcoin', year: 2014,
      date: '28 Feb 2014', dateLabel: 'Japanese bankruptcy filing', sortDate: '2014-02-28',
      amount: '647K BTC', metric: 'BTC in U.S. indictment', category: 'Hack',
      summary: 'Mt. Gox sought bankruptcy protection in Japan in February 2014. A later U.S. indictment traced roughly 647,000 stolen bitcoin and alleged that two men conspired to launder them.',
      source: sdny + 'pr/russian-nationals-charged-hacking-one-cryptocurrency-exchange-and-illicitly-operating', sourceName: doj,
      people: [
        person('Alexey Bilyuchenko', 'Defendant · indicted', 'CHARGED', 'The U.S. indictment charged Bilyuchenko in the laundering of bitcoin taken from the exchange.', 'conspiring to launder approximately 647,000 bitcoins', 'DOJ, describing the indictment'),
        person('Aleksandr Verner', 'Defendant · indicted', 'CHARGED', 'U.S. prosecutors named Verner as a co-defendant in the Mt. Gox money-laundering conspiracy.', 'charged in the Southern District of New York', 'DOJ, describing the indictment'),
        person('Mt. Gox', 'Exchange · victim', 'VICTIM', 'Customers’ holdings at the exchange formed the bulk of the bitcoin cited in the indictment.', 'bitcoins belonging to Mt. Gox’s customers', 'DOJ, describing the indictment')
      ]
    }
  ];
})();
