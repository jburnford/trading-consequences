# Putting Italy back in Italy: correcting country names in the Trading Consequences database

*Draft documentation, 17 December 2026. Every figure below comes from the rebuilt database; the full list of corrections is at the end.*

## The problem

Trading Consequences (2012–2014) text-mined about ten million pages of nineteenth-century documents and recorded every place name and commodity it found. Each place name was matched to an entry in the modern gazetteer GeoNames. In our 2016 article in *Historical Methods* we reported that a bug had put "the vast majority of the instances of 'Italy' in the corpus" on "a small Texan town, instead of the country", and said it would be simple to reassign them. The database dump we rebuilt in December 2026 still has the error.

In that dump the word "Italy" appears 218,454 times as a place. Only 12,415 of those mentions (6%) point at the country. The rest are spread over seven other places:

| Where "Italy" was placed | GeoNames | Mentions |
|---|---|---:|
| Italy, United States (TX), a populated place | [4700234](https://www.geonames.org/4700234) | 154,635 |
| Īţāliyā, United Arab Emirates, a diplomatic facility | [8052717](https://www.geonames.org/8052717) | 28,803 |
| Īţāliyā, Syria, a diplomatic facility | [8373467](https://www.geonames.org/8373467) | 11,514 |
| Italy, United States (NY), a populated place | [5122424](https://www.geonames.org/5122424) | 10,616 |
| Italy, United States (SC), a populated place | [4583126](https://www.geonames.org/4583126) | 442 |
| Italy, South Africa, a farm | [994447](https://www.geonames.org/994447) | 25 |
| a place in Madagascar since removed from GeoNames | [1063934](https://www.geonames.org/1063934) | 4 |

Italy was the worst case, not the only one. The same thing happened, at a smaller scale, to most country names.

## What went wrong

GeoNames lists many small places that share a country's name. When the geoparser met the word, it sometimes chose one of them. Three kinds of place account for the errors:

| Kind of place | Wrong placements | Mentions moved | Examples |
|---|---:|---:|---|
| Towns and villages | 197 | 282,886 | Places named after a country: Italy in Texas, Brazil in Indiana, Norway in South Carolina, Mexico in Maine, Canada in Kansas and Kentucky. |
| Embassies | 23 | 148,324 | GeoNames records embassies in Abu Dhabi, Dubai and Damascus as "diplomatic facilities" under the Arabic name of the country (Īţāliyā, Biljīkā, Almāniyā). The geoparser matched the English country name to them, presumably through GeoNames' alternative names, which we have not checked. So 32,988 mentions of Belgium in British trade tables were placed on the Belgian embassy in Abu Dhabi. |
| Farms, mills, mines and other sites | 23 | 16,332 | Farms in South Africa called Australia, Mauritius, India and Ceylon; sugar mills in Cuba called México, Chile and Argentina; a mine in Zimbabwe called Australia. |
| No longer in GeoNames | 1 | 4 | Entries that existed when the geoparser ran and have since been removed from GeoNames. |

By the country the wrong place is in:

| Country of the wrong place | Wrong placements | Mentions moved |
|---|---:|---:|
| United States | 102 | 258,320 |
| United Arab Emirates | 18 | 132,955 |
| Syria | 5 | 15,369 |
| South Africa | 10 | 13,606 |
| Peru | 4 | 5,561 |
| Colombia | 16 | 4,780 |
| Mexico | 12 | 3,806 |
| Canada | 6 | 2,539 |
| 29 other countries | 71 | 10,610 |

## The correction

The fix moves **447,546 mentions** from **244 wrong placements** to the right country, for **44 country names**. The database holds 74,744,515 place mentions in all, so this is 0.6% of them.

The rule is narrow on purpose:

1. Take a reviewed list of country names (the 44 below).
2. Find every placement of that exact printed name on a populated place, a facility, a mountain or a water body that lies in a *different* country.
3. Move those mentions to the country the geoparser already used for the same name elsewhere in the corpus.

Capitals, regions, states and continents are left alone, because those can be right: "Algeria" placed on Algiers, or "Guatemala" on the department of Guatemala, is a judgment call and not a plain error.

Nothing in the original tables is changed. The corrections are one table (`fixes.location_corrections`, one row per wrong placement, with its reason), and a view (`fixes.locationmention`) applies them while keeping the original placement beside the corrected one. Deleting a row undoes that correction.

### Checked

- After the correction, "Italy" has 218,454 mentions on the country (12,415 before) and none on Italy, Texas (154,635 before). That check was run on the first version of the batch.
- The total number of place mentions is the same before and after: 74,744,515.
- For each of the 44 names we read at least one sentence from its largest wrong placement; one is quoted under each name below. For Italy, Brazil, Canada, Australia, Belgium, Chile and Jamaica we read several.

### Names we left out

- **Italia** (2,074 mentions) and **Italien** (316). We had these in the first version and took them out after reading the sentences. "Italia" is the OCR's misreading of "Italics" in dockyard accounts ("Cost in Common Figures; Rate Book Prices in Italia"), and "Italien" is the French adjective. Neither is a place, so moving them to Italy would replace one error with another.
- **Georgia** and **Ga.** The other placement is the US state, which is plausible in this corpus.
- **Columbia, America, Tunis, Santo Domingo, Guatemala, Luxemburg, Kuwait, Samoa, Gold Coast, Finland** and **"S. A."**: ambiguous names, or cases where the other placement is a capital or region.

### Limits

- The smaller placements (under 150 mentions each) were accepted on the rule, not read one by one.
- The corrected target is the modern state GeoNames uses: Persia goes to Iran, Ceylon to Sri Lanka, Burma to Myanmar, Roumania to Romania. Linking them to the places as they were in the year of the document is a separate step.
- This fixes where a name is placed. It does not touch the other problems the 2016 article describes: tables read as sentences, OCR errors, and place names missing from GeoNames.

## Every correction

Grouped by the name as printed, largest first. "Mentions" is the number of place mentions moved. GeoNames numbers link to the entry the geoparser chose.

### Italy: 206,039 mentions from 7 wrong placements

Moved to the country placement, Italy (GeoNames [3175395](https://www.geonames.org/3175395)).

> In the first place, Italy must be revisited, and Mrs. Jameson had resolved not to leave England again without taking with her the child already mentioned more than once, in whom from her birth she had taken a tender and special interest.
>
> *Memoirs of the life of Anna Jameson, author of 'Sacred and legendary art' etc. / by Gerardine Macpherson.* (1878), Women's History. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Italy | populated place | United States (TX) | [4700234](https://www.geonames.org/4700234) | 154,635 |
| Īţāliyā | diplomatic facility | United Arab Emirates | [8052717](https://www.geonames.org/8052717) | 28,803 |
| Īţāliyā | diplomatic facility | Syria | [8373467](https://www.geonames.org/8373467) | 11,514 |
| Italy | populated place | United States (NY) | [5122424](https://www.geonames.org/5122424) | 10,616 |
| Italy | populated place | United States (SC) | [4583126](https://www.geonames.org/4583126) | 442 |
| Italy | farm | South Africa | [994447](https://www.geonames.org/994447) | 25 |
| (entry removed from GeoNames) | populated place | Madagascar | [1063934](https://www.geonames.org/1063934) | 4 |

### Belgium: 35,819 mentions from 5 wrong placements

Moved to the country placement, Belgium (GeoNames [2802361](https://www.geonames.org/2802361)).

> We asked that some one should be sent immediately, for the purpose of negotiating in the one case, and of watching in the other, the treaties which were then proceeding, that between Fvance and Belgium especially.
>
> *Index to the report from the Select Committee on Trade with Foreign Nations.* (1864), House of Commons Parliamentary Papers. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Biljīkā | diplomatic facility | United Arab Emirates | [8052776](https://www.geonames.org/8052776) | 32,988 |
| Belgium | populated place | United States (WI) | [5245314](https://www.geonames.org/5245314) | 1,329 |
| Belgium | populated place | United States (IL) | [4884380](https://www.geonames.org/4884380) | 1,219 |
| Belgium | populated place | United States (NY) | [5108652](https://www.geonames.org/5108652) | 153 |
| Belgium | populated place | United States (WV) | [4798529](https://www.geonames.org/4798529) | 130 |

### Netherlands: 28,584 mentions from 3 wrong placements

Moved to the country placement, Netherlands (GeoNames [2750405](https://www.geonames.org/2750405)).

> Soviet Union (Russia) Sweden ... ... Germany Netherlands ... Belgium Switzerland , ... Spain and Canary Islands Egypt ... ... ,.
>
> *Trade and navigation. Return (in part) to an order of the honourable the House of Commons, dated 8 February, 1933;--for, accounts relating to trade and navigation of the United Kingdom for each month during the year 1933.* (1933), House of Commons Parliamentary Papers. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Hawlandā | diplomatic facility | United Arab Emirates | [8052775](https://www.geonames.org/8052775) | 28,375 |
| Hawlandā | diplomatic facility | United Arab Emirates | [8226467](https://www.geonames.org/8226467) | 158 |
| Netherlands | populated place | United States (MO) | [4400197](https://www.geonames.org/4400197) | 51 |

### Germany: 26,187 mentions from 8 wrong placements

Moved to the country placement, Germany (GeoNames [2921044](https://www.geonames.org/2921044)).

> The Governments of Germany, France, and Austria have all shown some willingness to receive proposals for a Conference if the bases are such as they can approve, but the preliminary inquiries have not gone beyond this.
>
> *Commercial. No. 2 (1888). Correspondence relative to the conference on sugar bounties, held in London in 1887.* (1888), House of Commons Parliamentary Papers. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Almāniyā | diplomatic facility | United Arab Emirates | [8052719](https://www.geonames.org/8052719) | 7,463 |
| Almāniyā | diplomatic facility | United Arab Emirates | [8226878](https://www.geonames.org/8226878) | 7,376 |
| Germany | populated place | United States (OH) | [4512630](https://www.geonames.org/4512630) | 3,474 |
| Germany | populated place | United States (GA) | [4197018](https://www.geonames.org/4197018) | 2,492 |
| Germany | populated place | United States (PA) | [5191031](https://www.geonames.org/5191031) | 2,325 |
| Germany | populated place | United States (TX) | [4693385](https://www.geonames.org/4693385) | 1,976 |
| Germany | populated place | United States (IN) | [4828417](https://www.geonames.org/4828417) | 945 |
| Germany | populated locality | Canada | [5960669](https://www.geonames.org/5960669) | 136 |

### Brazil: 17,576 mentions from 8 wrong placements

Moved to the country placement, Brazil (GeoNames [3469034](https://www.geonames.org/3469034)).

> , , Other Countries .... Africa, Cape Verd Islands .... ,, Portendic , , Senegal , , Leeward Coast ,, Windward ,, . America, British Northern Colonies . ,, United States , , Brazil Total . .
>
> *Tables of the revenue, population, commerce, &c. of the United Kingdom, and its dependencies. Supplement to part VII. Colonies--1836. Compiled from official returns.* (1839), House of Commons Parliamentary Papers. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Brazil | seat of a second-order division | United States (IN) | [4254884](https://www.geonames.org/4254884) | 12,830 |
| Brazil | populated place | Colombia | [8185502](https://www.geonames.org/8185502) | 2,810 |
| Brazil | populated place | United States (MS) | [4419335](https://www.geonames.org/4419335) | 1,566 |
| Brazil | populated place | United States (KY) | [4285421](https://www.geonames.org/4285421) | 272 |
| Brazil | populated place | United States (TN) | [4608373](https://www.geonames.org/4608373) | 83 |
| El Brasil | populated place | Nicaragua | [3617945](https://www.geonames.org/3617945) | 10 |
| Brazil | populated place | United States (MO) | [4378282](https://www.geonames.org/4378282) | 4 |
| Brazil | populated place | Trinidad and Tobago | [3574931](https://www.geonames.org/3574931) | 1 |

### France: 16,912 mentions from 9 wrong placements

Moved to the country placement, France (GeoNames [3017382](https://www.geonames.org/3017382)).

> Italy has readily answered the call from this unloolced for market, and very large quantities of Italian wine, especially from the southern, provinces, have gone to France in the course of the year to be there manufactured into Bordeaux.
>
> *Commercial. No. 27 (1881). (Trade reports.) Reports from Her Majesty's consuls on the manufactures, commerce, &c., of their consular districts. Part VI.* (1881), House of Commons Parliamentary Papers. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Faransā | diplomatic facility | United Arab Emirates | [8052720](https://www.geonames.org/8052720) | 9,372 |
| France | populated place | United States (ID) | [5593532](https://www.geonames.org/5593532) | 4,706 |
| Faransā | diplomatic facility | Syria | [8373607](https://www.geonames.org/8373607) | 1,937 |
| France | populated place | Portugal | [2739299](https://www.geonames.org/2739299) | 536 |
| Faransā | diplomatic facility | United Arab Emirates | [8226141](https://www.geonames.org/8226141) | 133 |
| Aldeia France | populated place | Portugal | [2739298](https://www.geonames.org/2739298) | 101 |
| São Pedro de France | populated place | Portugal | [2739300](https://www.geonames.org/2739300) | 80 |
| France | hotel | Netherlands | [6503910](https://www.geonames.org/6503910) | 42 |
| France | farm | South Africa | [1003784](https://www.geonames.org/1003784) | 5 |

### Canada: 13,916 mentions from 23 wrong placements

Moved to the country placement, Canada (GeoNames [6251999](https://www.geonames.org/6251999)).

> Expresses the hope that the Dominion Government will withdraw their opposition to the ratification of the Newfoundland convention on the understanding that that Government will afterwards negotiate a similar treaty with Canada.
>
> *North American Nos. 135, 137-144, 146-154.* (1890), AMD Confidential Prints. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Canada | populated place | United States (KS) | [4269037](https://www.geonames.org/4269037) | 6,798 |
| Canada | populated place | United States (KY) | [4286733](https://www.geonames.org/4286733) | 4,733 |
| Canada | populated place | Belgium | [2800659](https://www.geonames.org/2800659) | 619 |
| Cañada | populated place | Honduras | [3614281](https://www.geonames.org/3614281) | 481 |
| Canadá | populated place | Colombia | [7539791](https://www.geonames.org/7539791) | 234 |
| La Cañada | populated place | Mexico | [4003216](https://www.geonames.org/4003216) | 220 |
| Canadá | populated place | Mexico | [3531714](https://www.geonames.org/3531714) | 203 |
| Canadá | populated place | Brazil | [3403448](https://www.geonames.org/3403448) | 146 |
| Cañada | populated place | Mexico | [3814155](https://www.geonames.org/3814155) | 119 |
| Cañada | site | United States (NM) | [5460060](https://www.geonames.org/5460060) | 104 |
| Canada | populated place | France | [3028894](https://www.geonames.org/3028894) | 101 |
| Canada | populated place | Saint Kitts and Nevis | [3575492](https://www.geonames.org/3575492) | 42 |
| Canadá | farm | Chile | [3897046](https://www.geonames.org/3897046) | 26 |
| Canadá | populated place | Colombia | [7539859](https://www.geonames.org/7539859) | 23 |
| Cañada | house | Argentina | [3862997](https://www.geonames.org/3862997) | 18 |
| Canadá | populated place | Brazil | [3403446](https://www.geonames.org/3403446) | 14 |
| Canadá | populated place | Colombia | [3687711](https://www.geonames.org/3687711) | 11 |
| Cañada | populated place | Honduras | [3614282](https://www.geonames.org/3614282) | 9 |
| Canada | populated locality | Portugal | [8378592](https://www.geonames.org/8378592) | 7 |
| Cañada | house | Argentina | [3862998](https://www.geonames.org/3862998) | 3 |
| Canada | populated place | Brazil | [3403449](https://www.geonames.org/3403449) | 2 |
| Rancho Chico Cañada Verde | populated place | Mexico | [4015718](https://www.geonames.org/4015718) | 2 |
| Cañada | populated place | Colombia | [3687713](https://www.geonames.org/3687713) | 1 |

### Australia: 13,068 mentions from 6 wrong placements

Moved to the country placement, Australia (GeoNames [2077456](https://www.geonames.org/2077456)).

> The British dominions and colonies have not been overjoyed at the alliance, this being particularly the case with Australia, though knowing that the Australians are for a white Australia the Japanese have refrained from going thither.
>
> *Further Correspondence Part XVI* (1921), AMD Confidential Prints. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Australia | farm | South Africa | [1022000](https://www.geonames.org/1022000) | 11,436 |
| Australia | mine | Zimbabwe | [895554](https://www.geonames.org/895554) | 1,338 |
| Estrella | populated place | Philippines | [1713713](https://www.geonames.org/1713713) | 198 |
| Australia | populated place | Mexico | [4017961](https://www.geonames.org/4017961) | 91 |
| Australia | populated place | Cuba | [3749390](https://www.geonames.org/3749390) | 3 |
| Australia | populated locality | Cuba | [3568173](https://www.geonames.org/3568173) | 2 |

### Norway: 9,244 mentions from 12 wrong placements

Moved to the country placement, Norway (GeoNames [3144096](https://www.geonames.org/3144096)).

> I France ....... Spain ....... Great Britain ..... Tuscany ...... Sardinia ...... Two Sicilies Austria ....... Uussia ....... Sweden and Norway ... Turkey and Egypt .... Greece ....... Rarbary States . .
>
> *Tables of the revenue, population, commerce, &c. of the United Kingdom, and its dependencies. Supplement to part XVIII. (Sect. A.) Statements relating to foreign countries. Compiled, for the most part, from the official returns of the respective countries.* (1851), House of Commons Parliamentary Papers. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Norway | populated place | United States (SC) | [4589556](https://www.geonames.org/4589556) | 6,289 |
| An Nurwīj | diplomatic facility | United Arab Emirates | [8226742](https://www.geonames.org/8226742) | 1,809 |
| Norway | populated place | United States (ME) | [4973840](https://www.geonames.org/4973840) | 390 |
| Norway | populated place | United States (MI) | [5004016](https://www.geonames.org/5004016) | 373 |
| Norway | populated place | Australia | [2154814](https://www.geonames.org/2154814) | 225 |
| Norway | populated place | United States (PA) | [4560056](https://www.geonames.org/4560056) | 99 |
| Norway | populated place | United States (IN) | [4924310](https://www.geonames.org/4924310) | 38 |
| An Nurwīj | diplomatic facility | United Arab Emirates | [8052407](https://www.geonames.org/8052407) | 9 |
| Norway | populated place | United States (OR) | [5743538](https://www.geonames.org/5743538) | 7 |
| Norway | populated locality | Canada | [6091138](https://www.geonames.org/6091138) | 3 |
| Norway | populated place | United States (IA) | [4869401](https://www.geonames.org/4869401) | 1 |
| Norway | populated place | United States (MS) | [4439104](https://www.geonames.org/4439104) | 1 |

### Mexico: 8,677 mentions from 9 wrong placements

Moved to the country placement, Mexico (GeoNames [3996063](https://www.geonames.org/3996063)).

> Dutch East Indies United States of America ... Mexico Venezuela Brazil ; Uruguay Argentina Republic Other Foreign Countries Total of Gold and Silver TOTAL OF GOLD AND SILVER.
>
> *Trade and navigation. Return (in part) to an order of the honourable the House of Commons, dated 30 January, 1934:--for, accounts relating to trade and navigation of the United Kingdom for each month during the year 1934.* (1934), House of Commons Parliamentary Papers. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Mexico | populated place | United States (ME) | [4971871](https://www.geonames.org/4971871) | 5,048 |
| Mexico | seat of a second-order division | United States (MO) | [4398103](https://www.geonames.org/4398103) | 2,652 |
| Mexico | populated place | United States (NY) | [5126705](https://www.geonames.org/5126705) | 366 |
| Mexico | populated place | United States (IN) | [4923509](https://www.geonames.org/4923509) | 248 |
| México | sugar mill | Cuba | [3547000](https://www.geonames.org/3547000) | 160 |
| México | populated place | Venezuela | [3632271](https://www.geonames.org/3632271) | 90 |
| Mexico | populated place | United States (SC) | [4587013](https://www.geonames.org/4587013) | 70 |
| Mexico | seat of a third-order division | Philippines | [1699805](https://www.geonames.org/1699805) | 28 |
| México | populated place | Cuba | [3546999](https://www.geonames.org/3546999) | 15 |

### United Kingdom: 7,100 mentions from 1 wrong placement

Moved to the country placement, United Kingdom (GeoNames [2635167](https://www.geonames.org/2635167)).

> As far as the import trade is concerned, it cannot be said, when the large share in it taken by the United Kingdom and her colonies is considered, that our interests have suffered much by the absence of British merchants from the port.
>
> *Annual series of trade reports, serial no. 2923 to 3065 (Trade. Navigation. Shipping: Annual and miscellaneous series (foreign countries)) [Full version]* (1903), House of Commons Parliamentary Papers. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Brīţāniyā | diplomatic facility | United Arab Emirates | [8052440](https://www.geonames.org/8052440) | 7,100 |

### Chile: 7,015 mentions from 10 wrong placements

Moved to the country placement, Chile (GeoNames [3895114](https://www.geonames.org/3895114)).

> Siam China .. Japan United States of America Cuba Mexico Central America Colombia Venezuela Ecuador Peru Chile Brazil Uruguay Bolivia Argentine Republic British West Africa . .
>
> *Trade and navigation. Return (in part) to an order of the Honourable the House of Commons, dated 23 January, 1929;--for, accounts relating to trade and navigation of the United Kingdom, for each month during the year 1929.* (1929), House of Commons Parliamentary Papers. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Chile | populated place | Peru | [3943910](https://www.geonames.org/3943910) | 4,296 |
| Vilca Chile | populated place | Peru | [3943908](https://www.geonames.org/3943908) | 1,155 |
| Chele | populated place | Mexico | [4014411](https://www.geonames.org/4014411) | 558 |
| Chile | populated place | Colombia | [3781110](https://www.geonames.org/3781110) | 424 |
| Chile | populated place | Cuba | [3740371](https://www.geonames.org/3740371) | 323 |
| Şile | seat of a second-order division | Turkey | [739636](https://www.geonames.org/739636) | 141 |
| Chile | populated place | Peru | [3943909](https://www.geonames.org/3943909) | 59 |
| Chile | populated place | Brazil | [3466218](https://www.geonames.org/3466218) | 39 |
| Chile | populated locality | Brazil | [6316866](https://www.geonames.org/6316866) | 14 |
| Chile | sugar mill | Cuba | [3564290](https://www.geonames.org/3564290) | 6 |

### Ireland: 6,594 mentions from 9 wrong placements

Moved to the country placement, Ireland (GeoNames [2963597](https://www.geonames.org/2963597)).

> Follett, and Mr. Robinson, regarding the right of the proprietor of the lighthouse in question to lev, tolls on flipping in Ireland, I am to request that you will furnish my Lords with a copy of Mich case, and of the opinions thereon.
>
> *Report from the Select Committee on lighthouses; together with the minutes of evidence, appendix, and index.* (1845), House of Commons Parliamentary Papers. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Ireland | populated place | United States (WA) | [5798389](https://www.geonames.org/5798389) | 1,890 |
| Ireland | populated place | United States (MS) | [4431222](https://www.geonames.org/4431222) | 1,604 |
| Ireland | populated locality | Canada | [5983746](https://www.geonames.org/5983746) | 1,540 |
| Ireland | populated place | United States (NH) | [5088000](https://www.geonames.org/5088000) | 825 |
| Ireland | populated place | United States (IN) | [4259515](https://www.geonames.org/4259515) | 445 |
| Ireland | populated place | United States (OH) | [4515220](https://www.geonames.org/4515220) | 213 |
| Ireland | populated place | United States (WV) | [4809886](https://www.geonames.org/4809886) | 50 |
| Ireland | populated place | United States (TX) | [4700128](https://www.geonames.org/4700128) | 26 |
| Ireland | farm | South Africa | [994564](https://www.geonames.org/994564) | 1 |

### Cuba: 5,666 mentions from 13 wrong placements

Moved to the country placement, Cuba (GeoNames [3562981](https://www.geonames.org/3562981)).

> arranged for the extension of his own term of office and for an alteration in the Constitution of Cuba, Dr. Torriente was one of those Conservatives who would not give his consent or support to General Machado in his activities.
>
> *Further correspondence respecting America. Parts V-VIII.* (1943), AMD Confidential Prints. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Cuba | populated place | Mexico | [4012395](https://www.geonames.org/4012395) | 1,404 |
| Cuba | populated place | United States (NY) | [5114325](https://www.geonames.org/5114325) | 1,100 |
| Cuba | populated place | United States (IL) | [4889256](https://www.geonames.org/4889256) | 1,069 |
| Cuba | populated place | United States (MO) | [4383070](https://www.geonames.org/4383070) | 813 |
| Cuba | populated place | United States (IL) | [4889255](https://www.geonames.org/4889255) | 455 |
| Cuba | populated place | United States (KS) | [4270169](https://www.geonames.org/4270169) | 402 |
| Cuba | populated place | Colombia | [3685577](https://www.geonames.org/3685577) | 197 |
| Cuba | populated place | United States (AL) | [4057830](https://www.geonames.org/4057830) | 117 |
| Cuba | populated place | Colombia | [3685580](https://www.geonames.org/3685580) | 55 |
| Cuba | populated place | Philippines | [1716666](https://www.geonames.org/1716666) | 25 |
| Cuba | populated place | Bolivia | [3918800](https://www.geonames.org/3918800) | 16 |
| Cuba | populated place | Colombia | [3781498](https://www.geonames.org/3781498) | 7 |
| Cuba | populated place | Mexico | [4012393](https://www.geonames.org/4012393) | 6 |

### Switzerland: 5,382 mentions from 4 wrong placements

Moved to the country placement, Switzerland (GeoNames [2658434](https://www.geonames.org/2658434)).

> Aden and Dependencies British India Straits Settlements Canada Other British Countries Finland Sweden ... ... ... ... JJorway , Denmark Poland Germany ... ... ... ... Motherlands Belgium France ... ... ... ... Switzerland.
>
> *Trade and navigation. Return (in part) to an order of the honourable the House of Commons dated 1 February 1939:--for accounts relating to trade and navigation of the United Kingdom for each month during the year 1939* (1939), House of Commons Parliamentary Papers. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Suwīsrā | diplomatic facility | United Arab Emirates | [8053988](https://www.geonames.org/8053988) | 3,730 |
| Suwīsrā | diplomatic facility | Syria | [8373472](https://www.geonames.org/8373472) | 1,643 |
| Switzerland | populated place | United States (SC) | [4598163](https://www.geonames.org/4598163) | 7 |
| Switzerland | populated place | United States (FL) | [4174655](https://www.geonames.org/4174655) | 2 |

### Sweden: 5,314 mentions from 4 wrong placements

Moved to the country placement, Sweden (GeoNames [2661886](https://www.geonames.org/2661886)).

> It is an industry in which the Maritime Provinces as well as Quebec and Ontario, not to speak of British Columbia, are deeply interested . The United States, Sweden, Norway and Russia are our strongest competitors in the European market.
>
> *Debates of the Senate of the Dominion of Canada, 1894 : fourth session, seventh Parliament* (1894), Early Official Publications. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Sweden | populated place | United States (SC) | [4598140](https://www.geonames.org/4598140) | 4,773 |
| As Suwīd | diplomatic facility | United Arab Emirates | [8225417](https://www.geonames.org/8225417) | 382 |
| Sweden | populated place | United States (PA) | [5215020](https://www.geonames.org/5215020) | 139 |
| Sweden | populated place | United States (ME) | [4980296](https://www.geonames.org/4980296) | 20 |

### India: 3,953 mentions from 10 wrong placements

Moved to the country placement, India (GeoNames [1269750](https://www.geonames.org/1269750)).

> Countries competing with the Caucasus in furnishing manganese to the markets of the world, such as India and Brazil, have seriously gone into the question of successful rivalry with the Caucasus.
>
> *Annual series of trade reports, serial no. 4176 to 4387 (Trade. Navigation. Shipping: Annual and miscellaneous series (foreign countries)) [Full version]* (1909), House of Commons Parliamentary Papers. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Al Hind | diplomatic facility | United Arab Emirates | [8052436](https://www.geonames.org/8052436) | 1,121 |
| India | triangulation station | Afghanistan | [1455460](https://www.geonames.org/1455460) | 715 |
| India | farm | South Africa | [994821](https://www.geonames.org/994821) | 630 |
| India | railroad siding | South Africa | [994820](https://www.geonames.org/994820) | 429 |
| India | populated place | United States (PA) | [5194768](https://www.geonames.org/5194768) | 400 |
| India | populated place | United States (MS) | [4430906](https://www.geonames.org/4430906) | 324 |
| India | populated place | United States (TX) | [4699848](https://www.geonames.org/4699848) | 191 |
| India | populated place | United States (TN) | [4050654](https://www.geonames.org/4050654) | 109 |
| India | populated place | Gambia | [2413391](https://www.geonames.org/2413391) | 30 |
| Índia | populated place | Brazil | [3461295](https://www.geonames.org/3461295) | 4 |

### Russia: 3,450 mentions from 4 wrong placements

Moved to the country placement, Russia (GeoNames [2017370](https://www.geonames.org/2017370)).

> Africa Australia .. Brazil .. British East Indies Belgium China Denmark France Great Britain Greece Holland .. Italy Norway Portugal .. Russia Roumania.. Spain Sweden Turkey United States of America West Indies Zollvercin ports . .
>
> *Reports from H.M. Diplomatic and Consular Officers Abroad on Trade and Finance [Full version]* (1889), House of Commons Parliamentary Papers. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Russia | populated place | United States (OH) | [5168839](https://www.geonames.org/5168839) | 1,622 |
| Russia | populated place | United States (NY) | [5134662](https://www.geonames.org/5134662) | 934 |
| Russia | populated place | United States (NJ) | [5103567](https://www.geonames.org/5103567) | 835 |
| Russia | populated place | United States (NY) | [5134661](https://www.geonames.org/5134661) | 59 |

### Turkey: 3,059 mentions from 5 wrong placements

Moved to the country placement, Turkey (GeoNames [298795](https://www.geonames.org/298795)).

> The Turkish Minister for Foreign Affairs had replied that he would study this suggestion with all the sympathy that was warranted by the relations between Turkey and Roumania and the friendship between Turkey and Great Britain.
>
> *Turkey. Further Correspondence. Parts XXXVII-XXXVIII* (1939), AMD Confidential Prints. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Turkīyā | diplomatic facility | United Arab Emirates | [8052714](https://www.geonames.org/8052714) | 2,230 |
| Turkey | populated place | United States (AR) | [4134036](https://www.geonames.org/4134036) | 429 |
| Turkey | populated place | United States (KY) | [4311380](https://www.geonames.org/4311380) | 349 |
| Turkey | populated place | United States (WV) | [4825189](https://www.geonames.org/4825189) | 36 |
| Turkey | populated place | United States (OH) | [4526657](https://www.geonames.org/4526657) | 15 |

### Peru: 2,672 mentions from 11 wrong placements

Moved to the country placement, Peru (GeoNames [3932488](https://www.geonames.org/3932488)).

> ANY appreciation of the present political situation in Ecuador cannot fail to take into account the overwhelming influence of the border dispute between Ecuador and Peru, which completely overshadows all other interests in this country.
>
> *Correspondence respecting America. Parts I-IV* (1942), AMD Confidential Prints. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Peru | seat of a second-order division | United States (IN) | [4924733](https://www.geonames.org/4924733) | 997 |
| Peru | populated place | Brazil | [3454063](https://www.geonames.org/3454063) | 399 |
| Peru | populated place | United States (IL) | [4905770](https://www.geonames.org/4905770) | 257 |
| Peru | mountain | Brazil | [3392255](https://www.geonames.org/3392255) | 235 |
| Peru | populated place | United States (NY) | [5131010](https://www.geonames.org/5131010) | 219 |
| Perus | populated place | Brazil | [3392254](https://www.geonames.org/3392254) | 216 |
| Perú | populated place | Bolivia | [3908087](https://www.geonames.org/3908087) | 202 |
| Perú | populated place | Colombia | [3768788](https://www.geonames.org/3768788) | 107 |
| Chahār Ţāq-e Perū | populated place | Iran | [121180](https://www.geonames.org/121180) | 33 |
| Peru | populated place | United States (NE) | [5075014](https://www.geonames.org/5075014) | 6 |
| Peru | populated place | United States (ME) | [4975080](https://www.geonames.org/4975080) | 1 |

### Spain: 2,425 mentions from 2 wrong placements

Moved to the country placement, Spain (GeoNames [2510769](https://www.geonames.org/2510769)).

> Situated near the mouth of the Adour, on the right bank, they are supplied with coal from the United Kingdom and Germany and with ore from Spain, both landed direct within the works from steamers brought alongside the wharves.
>
> *Annual series of trade reports, serial no. 3475 to 3738 (Trade. Navigation. Shipping: Annual and miscellaneous series (foreign countries)) [Full version]* (1906), House of Commons Parliamentary Papers. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Spain | populated place | United States (GA) | [4223844](https://www.geonames.org/4223844) | 1,598 |
| Spain | populated place | United States (SD) | [5231981](https://www.geonames.org/5231981) | 827 |

### Denmark: 2,091 mentions from 8 wrong placements

Moved to the country placement, Denmark (GeoNames [2623032](https://www.geonames.org/2623032)).

> From Finland Russia Germany England France Denmark Sweden aud Norway Holland Belgium Spain Portugal Italy.. Rio de Janeiro New York . .
>
> *Commercial. No. 21 (1881). (Trade reports.) Reports from Her Majesty's consuls on the manufactures, commerce, &c., of their consular districts. Part V.* (1881), House of Commons Parliamentary Papers. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Denmark | populated place | United States (SC) | [4576544](https://www.geonames.org/4576544) | 1,403 |
| Denmark | populated place | United States (IN) | [4256574](https://www.geonames.org/4256574) | 629 |
| Denmark | populated place | United States (WI) | [5250470](https://www.geonames.org/5250470) | 20 |
| Denmark | populated place | United States (NY) | [5114861](https://www.geonames.org/5114861) | 14 |
| Denmark | populated place | United States (IA) | [4853775](https://www.geonames.org/4853775) | 13 |
| Denmark | populated place | United States (ME) | [4962442](https://www.geonames.org/4962442) | 6 |
| Denmark | populated place | Canada | [5937821](https://www.geonames.org/5937821) | 4 |
| Denmark | populated place | United States (NY) | [5114862](https://www.geonames.org/5114862) | 2 |

### Greece: 1,728 mentions from 3 wrong placements

Moved to the country placement, Greece (GeoNames [390903](https://www.geonames.org/390903)).

> This was all the more necessary, since the idea of associating Turkey and Greece with defence planning for the Mediterranean was superfluous and useless so long as there was nc political structure upon which such planning could be based.
>
> *Turkey. Further Correspondence Part V.* (1951), AMD Confidential Prints. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Al Yūnān | diplomatic facility | United Arab Emirates | [8052415](https://www.geonames.org/8052415) | 1,462 |
| Al Yūnān | diplomatic facility | Syria | [8373731](https://www.geonames.org/8373731) | 209 |
| Greece | populated place | United States (NY) | [5119251](https://www.geonames.org/5119251) | 57 |

### Egypt: 1,718 mentions from 8 wrong placements

Moved to the country placement, Egypt (GeoNames [357994](https://www.geonames.org/357994)).

> t The Colony and Protectorate of Southern Nigeria, and the Protectorate of Northern Nigeria, are shown i Iricfuded in Egypt prior to 1914.
>
> *Trade and navigation. Return (in part) to an order of the Honourable the House of Commons, dated 1 March 1916;--for accounts relating to trade and navigation of the United Kingdom, for each month during the year 1916.* (1916), House of Commons Parliamentary Papers. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Egypt | populated place | United States (VT) | [5235851](https://www.geonames.org/5235851) | 667 |
| Egypt | populated place | United States (PA) | [5188351](https://www.geonames.org/5188351) | 574 |
| Mişr | diplomatic facility | United Arab Emirates | [8056719](https://www.geonames.org/8056719) | 276 |
| Egypt | populated place | United States (AL) | [4060312](https://www.geonames.org/4060312) | 101 |
| As Sifārah al Mişrīyah | diplomatic facility | Syria | [8373687](https://www.geonames.org/8373687) | 66 |
| Egypt | populated place | United States (KY) | [4290914](https://www.geonames.org/4290914) | 21 |
| Egypt | populated place | United States (IN) | [4919965](https://www.geonames.org/4919965) | 11 |
| Egypt | farm | South Africa | [1006526](https://www.geonames.org/1006526) | 2 |

### Jamaica: 1,607 mentions from 4 wrong placements

Moved to the country placement, Jamaica (GeoNames [3489940](https://www.geonames.org/3489940)).

> Under these circumstances, I could make no reference to him, and though she seemed somewhat downcast, all she said was, that she supposed she would be as well off in Jamaica as she had been here.
>
> *Class A. Correspondence with the British commissioners at Sierra Leone, Havana, the Cape of Good Hope, Jamaica, Loanda, and the Cape Verd Islands; and reports from British Vice-Admiralty Courts, and from British naval officers, relating to the slave trade. From April 1, 1850, to March 31, 1851.* (1851), House of Commons Parliamentary Papers. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Jamaica | section of a populated place | United States (NY) | [5122520](https://www.geonames.org/5122520) | 1,470 |
| Jamaica | populated place | Cuba | [3556406](https://www.geonames.org/3556406) | 132 |
| Jamaica | populated place | United States (IL) | [4241731](https://www.geonames.org/4241731) | 4 |
| Jamaica | populated locality | Brazil | [3460185](https://www.geonames.org/3460185) | 1 |

### Colombia: 1,565 mentions from 9 wrong placements

Moved to the country placement, Colombia (GeoNames [3686110](https://www.geonames.org/3686110)).

> I am told that his wife is an intimate friend of the wife of the recently inaugurated President of Colombia, Dr. Alfonso Lopez, and that, owing to this favour at court, Sehor Rocha Schloss looks forward to an extended period of charge.
>
> *Correspondence respecting America. Parts I-IV* (1942), AMD Confidential Prints. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Colombia | populated place | Mexico | [3530446](https://www.geonames.org/3530446) | 623 |
| Colombia | populated place | Mexico | [3530445](https://www.geonames.org/3530445) | 422 |
| Colombia | hotel | Italy | [6473213](https://www.geonames.org/6473213) | 142 |
| Colombia | populated place | Venezuela | [3645368](https://www.geonames.org/3645368) | 126 |
| Colombia | railroad siding | South Africa | [1013040](https://www.geonames.org/1013040) | 94 |
| Colombia | seat of a second-order division | Cuba | [3563856](https://www.geonames.org/3563856) | 93 |
| Colombia | populated place | Venezuela | [3645367](https://www.geonames.org/3645367) | 36 |
| Colombia | populated place | Mexico | [3530447](https://www.geonames.org/3530447) | 27 |
| Hacienda La Colombia | estate | Ecuador | [3657173](https://www.geonames.org/3657173) | 2 |

### Persia: 1,355 mentions from 3 wrong placements

Moved to the country placement, Iran (GeoNames [130758](https://www.geonames.org/130758)).

> Persia is the first Government in the world who recognised the Soviet Government of Russia, in the midst of the predominance and great prestige of Great Britain in Persia, and welcomed your representative with cheers and kindness.
>
> *Persia. Further Correspondence Part XII* (1922), AMD Confidential Prints. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Persia | populated place | United States (NY) | [5131003](https://www.geonames.org/5131003) | 1,122 |
| Persia | populated place | United States (TN) | [4648866](https://www.geonames.org/4648866) | 231 |
| Persia | populated place | United States (IA) | [4871055](https://www.geonames.org/4871055) | 2 |

### Gambia: 995 mentions from 5 wrong placements

Moved to the country placement, Gambia (GeoNames [2413451](https://www.geonames.org/2413451)).

> of ,, S.. Colony of .. Golu Coast Sierra Leone ., Gambia TotalVest Africa .. Bermuda British Honduras . .
>
> *Statistical abstract for the British Empire in each year from 1892 to 1906. Fourth number.* (1908), House of Commons Parliamentary Papers. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Gambia | populated place | Sierra Leone | [2409227](https://www.geonames.org/2409227) | 478 |
| Gambia | populated place | Sierra Leone | [2409225](https://www.geonames.org/2409225) | 276 |
| Gambia | populated place | Sierra Leone | [2409223](https://www.geonames.org/2409223) | 195 |
| Gambia | populated place | Sierra Leone | [2409224](https://www.geonames.org/2409224) | 43 |
| Gambia | populated place | Sierra Leone | [2409226](https://www.geonames.org/2409226) | 3 |

### Venezuela: 853 mentions from 5 wrong placements

Moved to the country placement, Venezuela (GeoNames [3625428](https://www.geonames.org/3625428)).

> Cuba Mexico Central America Colombia Venezuela Ecuador Peru Chile Brazil Uruguay Argentine Republic British West Africa .. ,, South Africa , , East.
>
> *Trade and navigation. Return (in part) to an order of the Honourable the House of Commons, dated 18 January, 1924;--for accounts relating to trade and navigation of the United Kingdom, for each month during the year 1924.* (1924), House of Commons Parliamentary Papers. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Venezuela | populated place | Colombia | [3666178](https://www.geonames.org/3666178) | 472 |
| Venezuela | populated place | Brazil | [3385237](https://www.geonames.org/3385237) | 197 |
| Venezuela | populated place | Brazil | [3445324](https://www.geonames.org/3445324) | 142 |
| Venezuela | populated locality | Colombia | [8599003](https://www.geonames.org/8599003) | 23 |
| Venezuela | seat of a second-order division | Cuba | [3534432](https://www.geonames.org/3534432) | 19 |

### Mauritius: 837 mentions from 1 wrong placement

Moved to the country placement, Mauritius (GeoNames [934292](https://www.geonames.org/934292)).

> If you look to the question of a coaling depot in the simplest possible form of what that means, I think you could establish a coaling depot in some other island where it would be equally as useful to us as the Mauritius would be.
>
> *Index to the report from the Select Committee on Army (India and the Colonies).* (1867), House of Commons Parliamentary Papers. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Mauritius | farm | South Africa | [977923](https://www.geonames.org/977923) | 837 |

### New Zealand: 797 mentions from 1 wrong placement

Moved to the country placement, New Zealand (GeoNames [2186224](https://www.geonames.org/2186224)).

> On the other hand the number of English barristers who would avail themselves of the Act for the purpose of admission in New Zealand where they would have the right to practise both as barristers and solicitors would presumably be great.
>
> *Colonial Conference, 1907. Minutes of proceedings of the Colonial Conference, 1907.* (1907), House of Commons Parliamentary Papers. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| New Zealand | populated locality | Canada | [6087855](https://www.geonames.org/6087855) | 797 |

### Ceylon: 672 mentions from 5 wrong placements

Moved to the country placement, Sri Lanka (GeoNames [1227603](https://www.geonames.org/1227603)).

> Bengal, Assam, Bihar and Orissa Burma ... ... Straits Settlements and Malay States Ceylon .&gt;.
>
> *Trade and navigation. Return (in part) to an order of the honourable the House of Commons, dated 3 February, 1932;--for, accounts relating to trade and navigation of the United Kingdom for each month during the year 1932.* (1932), House of Commons Parliamentary Papers. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Ceylon | populated place | United States (IN) | [4918892](https://www.geonames.org/4918892) | 275 |
| Ceylon | farm | South Africa | [1013768](https://www.geonames.org/1013768) | 147 |
| Ceylon | populated place | United States (OH) | [5149711](https://www.geonames.org/5149711) | 120 |
| Ceylon | populated place | United States (GA) | [4187179](https://www.geonames.org/4187179) | 71 |
| Ceylon | populated place | Canada | [5919304](https://www.geonames.org/5919304) | 59 |

### Italie: 655 mentions from 1 wrong placement

Moved to the country placement, Italy (GeoNames [3175395](https://www.geonames.org/3175395)).

> Une si grande extension de la puissance Autrichienne on Italie en dehors des stipulations des Traites constituc un danger grave pour le Piemont, contrc lequel son Gouvernement a le droit de protester.
>
> *Correspondence respecting the affairs of Italy. January to May, 1859.* (1859), House of Commons Parliamentary Papers. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Italien | section of a populated place | Luxembourg | [2960411](https://www.geonames.org/2960411) | 655 |

### South Italy: 466 mentions from 3 wrong placements

Moved to the country placement, Italy (GeoNames [3175395](https://www.geonames.org/3175395)).

> It is only of late years that this sauce has become an important article of export, though almost every cottager in South Italy has made it at his door every September and October, as far back as anyone living can remember.
>
> *Annual series of trade reports, serial no. 3917 to 4175 (Trade. Navigation. Shipping: Annual and miscellaneous series (foreign countries)) [Full version]* (1908), House of Commons Parliamentary Papers. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Italy | populated place | United States (TX) | [4700234](https://www.geonames.org/4700234) | 410 |
| Italy | populated place | United States (NY) | [5122424](https://www.geonames.org/5122424) | 55 |
| Italy | populated place | United States (SC) | [4583126](https://www.geonames.org/4583126) | 1 |

### Argentina: 463 mentions from 7 wrong placements

Moved to the country placement, Argentina (GeoNames [3865483](https://www.geonames.org/3865483)).

> As against this, both Mr. Avra Warren and Mr. Braden have stated that the United States Government recognise the predominant economic interest of Great Britain in Argentina and believe that there is room for the United States as well.
>
> *Further correspondence respecting America. Parts XIII-XVI* (1945), AMD Confidential Prints. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Argentina | populated place | Colombia | [8184130](https://www.geonames.org/8184130) | 181 |
| Argentina | populated place | Mexico | [3977723](https://www.geonames.org/3977723) | 131 |
| Argentina | populated place | Brazil | [3471545](https://www.geonames.org/3471545) | 60 |
| Argentina | sugar mill | Cuba | [3568546](https://www.geonames.org/3568546) | 37 |
| Argentina | populated place | Brazil | [3471546](https://www.geonames.org/3471546) | 31 |
| La Argentina | populated place | Colombia | [3679846](https://www.geonames.org/3679846) | 14 |
| Argentina | populated place | Brazil | [3471547](https://www.geonames.org/3471547) | 9 |

### North Italy: 448 mentions from 2 wrong placements

Moved to the country placement, Italy (GeoNames [3175395](https://www.geonames.org/3175395)).

> The Italians are naturally sober, but, in the manufacturing centres of North Italy, the use of spirits has, unfortunately, increased of late years, and I am informed that the evil also exists among the mining population of Sardinia.
>
> *Foreign Office. 1892. Miscellaneous Series. Reports on subjects of general and commercial interest. Argentine Republic. [Full version]* (1892), House of Commons Parliamentary Papers. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Italy | populated place | United States (TX) | [4700234](https://www.geonames.org/4700234) | 411 |
| Italy | populated place | United States (NY) | [5122424](https://www.geonames.org/5122424) | 37 |

### Syria: 436 mentions from 2 wrong placements

Moved to the country placement, Syria (GeoNames [163843](https://www.geonames.org/163843)).

> I have therefore assumed that these States will not at first be inclined to join an Arab Federation or League, though, if such a union succeeded between Iraq and Syria, there is every likelihood that they would in time wish to join it.
>
> *Eastern Affairs. Further Correspondence Parts LLI-LV* (1943), AMD Confidential Prints. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Syria | section of a populated place | Egypt | [412814](https://www.geonames.org/412814) | 435 |
| Syria | populated place | United States (IN) | [4265649](https://www.geonames.org/4265649) | 1 |

### Britain: 431 mentions from 1 wrong placement

Moved to the country placement, United Kingdom (GeoNames [2635167](https://www.geonames.org/2635167)).

> Both presidential candidates having pledged themselves to give all aid short of war to Britain, public opinion takes it for granted that now the Administration will take early steps to implement this pledge more fully.
>
> *North America Further Correspondence Parts LIII-LIV* (1940), AMD Confidential Prints. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Britain | populated place | United States (VA) | [4749010](https://www.geonames.org/4749010) | 431 |

### Roumania: 414 mentions from 1 wrong placement

Moved to the country placement, Romania (GeoNames [798549](https://www.geonames.org/798549)).

> I am most anxious on political grounds that ships should withdraw before economic congress at Smyrna opens and before Ismet Pasha, whose departure from Roumania is reported to be again delaved.
>
> *Turkey. Further Correspondence Part III.* (1923), AMD Confidential Prints. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Roumánia | populated place | Greece | [254205](https://www.geonames.org/254205) | 414 |

### Burma: 361 mentions from 1 wrong placement

Moved to the country placement, Myanmar (GeoNames [1327865](https://www.geonames.org/1327865)).

> Tho patwari schools of the United Provinces and tho Punjab are controlled by the provincial Directors of Land Records, and the school for village officers in Sind and the survey schools of Burma by the Education Department.
>
> *East India (education). Progress of education in India, 1897-98 to 1901-02. Vol. I.--Fourth quinquennial review.* (1904), House of Commons Parliamentary Papers. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Burma | populated locality | Nepal | [7963261](https://www.geonames.org/7963261) | 361 |

### Bolivia: 283 mentions from 4 wrong placements

Moved to the country placement, Bolivia (GeoNames [3923057](https://www.geonames.org/3923057)).

> The United States, however, has shown an active interest in the development of Bolivia, and the possibilities of agricultural settlement in eastern Bolivia, especially in the Santa Cruz and Cochabamba areas, have been under examination.
>
> *Further correspondence respecting America. Parts XIII-XVI* (1945), AMD Confidential Prints. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Bolivia | seat of a second-order division | United States (NC) | [4456615](https://www.geonames.org/4456615) | 271 |
| Hacienda Bolivia | populated place | Ecuador | [3657329](https://www.geonames.org/3657329) | 8 |
| Bolivia | populated place | Brazil | [3405387](https://www.geonames.org/3405387) | 2 |
| Bolivia | populated place | Venezuela | [3648104](https://www.geonames.org/3648104) | 2 |

### Ecuador: 274 mentions from 4 wrong placements

Moved to the country placement, Ecuador (GeoNames [3658394](https://www.geonames.org/3658394)).

> Still, however, it should be borne in mind that the gold export forms part of the actual balance of trade, and looked at in this respect the United Kingdom still retains the first place in imports to Ecuador.
>
> *Annual series of trade reports, serial no. 3917 to 4175 (Trade. Navigation. Shipping: Annual and miscellaneous series (foreign countries)) [Full version]* (1908), House of Commons Parliamentary Papers. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Ecuador | populated place | Colombia | [3792513](https://www.geonames.org/3792513) | 181 |
| Ecuador | populated place | Peru | [3697451](https://www.geonames.org/3697451) | 51 |
| Ecuador | populated place | Colombia | [3685055](https://www.geonames.org/3685055) | 40 |
| Ecuador | mine | Chile | [3892079](https://www.geonames.org/3892079) | 2 |

### South Britain: 267 mentions from 1 wrong placement

Moved to the country placement, United Kingdom (GeoNames [2635167](https://www.geonames.org/2635167)).

> The Ordnance Survey of part Of South Britain may serve as an example of Ihe first kind j the Ordnance Survey of Ireland is ah example of the second kind.
>
> *Ordnance maps. Correspondence respecting the scale for the ordnance survey, and upon contouring and hill delineation.* (1854), House of Commons Parliamentary Papers. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| South Britain | populated place | United States (CT) | [4843242](https://www.geonames.org/4843242) | 267 |

### Algeria: 178 mentions from 2 wrong placements

Moved to the country placement, Algeria (GeoNames [2589581](https://www.geonames.org/2589581)).

> Phosphate of lime is found in sucli a great number of places in the province of Constantine, and is so easily worked, that it can be considered one of the first mineral resources of Algeria.
>
> *No. 3712 Annual Series. Diplomatic and Consular Reports. France. Report for the year 1905 on the trade, commerce and agriculture of Algeria. Reference to previous report, Annual Series No. 3479.* (1906), House of Commons Parliamentary Papers. One of the sentences that had been placed on the largest wrong placement below.

| Placed on | Kind | In | GeoNames | Mentions |
|---|---|---|---|---:|
| Al Jazā’ir | diplomatic facility | United Arab Emirates | [8056720](https://www.geonames.org/8056720) | 168 |
| Alegria | seat of a third-order division | Philippines | [1731572](https://www.geonames.org/1731572) | 10 |

## Sources

- Jim Clifford, Beatrice Alex, Colin M. Coates, Ewan Klein and Andrew Watson, "Geoparsing history: Locating commodities in ten million pages of nineteenth-century sources", *Historical Methods* 49:3 (2016), 115–131, at p. 122. doi:10.1080/01615440.2015.1116419
- Trading Consequences database dump (PostgreSQL), rebuilt 16 December 2026.
- GeoNames `allCountries` download of 17 December 2026, for the names and feature codes of the wrong placements. The identifiers are the ones the geoparser recorded.

