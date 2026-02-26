# Domain Model: Retail Sell-Through Reporting

## Tables

### Retailer

Stores the list of retailers the system ingests data from.

| Column | Type | Notes |
|--------|------|-------|
| id | integer | Primary key |
| name | text | e.g. Kmart, Walmart, Smyths |
| currency | text | AUD, USD, GBP |

---

### Product

| Column | Type | Notes |
|--------|------|-------|
| TBC | — | Toy Monster's internal product catalog. Each product maps to one or more retailer-specific codes via RetailerProduct. |

---

### RetailerProduct

The mapping between a Toy Monster product and its retailer-specific code. This is where the Kmart Keycode, Walmart Item Number, and Smyths Article # all live.

| Column | Type | Notes |
|--------|------|-------|
| id | integer | Primary key |
| product_id | integer | FK → Product |
| retailer_id | integer | FK → Retailer |
| retailer_sku | text | Retailer's own product identifier |
| status | text | Active / inactive — per retailer |

---

### ReportingWeek

The normalised week that data gets assigned to at import time — since not all retailers include a week identifier in their raw exports.

| Column | Type | Notes |
|--------|------|-------|
| id | integer | Primary key |
| week_start_date | date | Monday of the reporting week |
| week_number | integer | e.g. 6 |
| year | integer | e.g. 2026 |

---

### SellThroughRecord

The core table — one row per product, per retailer, per week. This is where all the sales and inventory data lives. Comparisons such as vs prior week and vs same week last year are calculated at query time by referencing historical rows — they are not stored as separate columns.

| Column | Type | Notes |
|--------|------|-------|
| id | integer | Primary key |
| retailer_product_id | integer | FK → RetailerProduct |
| reporting_week_id | integer | FK → ReportingWeek |
| region | text | Smyths only (UK, CE, France); null for other retailers |
| units_sold | integer | Units sold this week |
| dollar_sales | decimal | Sales in retailer's currency |
| avg_retail_price | decimal | Average retail price this week |
| soh | integer | Stock on hand |
| sit | integer | Stock in transit (Kmart only; null for others) |
| dc_soh | integer | Distribution centre stock on hand (Walmart only; null for others) |
| soo | integer | Stock on order |
| store_count_with_soh | integer | Number of stores with stock on hand |
| in_stock_pct | decimal | In-stock percentage (Walmart only; null for others) |

---

### RetailerColumnMapping

Configuration table that tells the system how to read each retailer's raw portal export and map it to the correct field in SellThroughRecord.

| Column | Type | Notes |
|--------|------|-------|
| id | integer | Primary key |
| retailer_id | integer | FK → Retailer |
| source_tab | text | Tab name in the export file (Walmart has multiple; null for Kmart/Smyths) |
| source_column | text | Raw column name from the portal (e.g. `Weekly Nett Sales Units`) |
| target_field | text | Field in SellThroughRecord it maps to (e.g. `units_sold`) |
| transformation | text | How to process it — e.g. direct, sum, calculated |

---

### DataImport

Tracks each ingestion of a raw portal file — useful for auditing, reprocessing, and knowing which week a file was assigned to.

| Column | Type | Notes |
|--------|------|-------|
| id | integer | Primary key |
| retailer_id | integer | FK → Retailer |
| reporting_week_id | integer | FK → ReportingWeek |
| source_file | text | Original filename |
| imported_at | timestamp | When the file was processed |
| status | text | pending, processing, complete, failed |

---

## Diagram

```
┌──────────────────┐                         ┌──────────────────┐
│    Product       │                         │    Retailer      │
├──────────────────┤                         ├──────────────────┤
│ TBC              │                         │ id               │
│ (Toy Monster's   │                         │ name             │
│  internal        │                         │ currency         │
│  catalog)        │                         └──┬───────────────┘
└────────┬─────────┘                            │
         │                            ┌─────────┴──────────────────────────┐
         └──────────┐                 │                                    │
                    ▼                 ▼                                    ▼
           ┌──────────────────────┐        ┌───────────────────────────────────┐
           │   RetailerProduct    │        │      RetailerColumnMapping        │
           ├──────────────────────┤        ├───────────────────────────────────┤
           │ id                   │        │ id                                │
           │ product_id           │        │ retailer_id                       │
           │ retailer_id          │        │ source_tab                        │
           │ retailer_sku         │        │ source_column                     │
           │ status               │        │ target_field                      │
           └──────────┬───────────┘        │ transformation                    │
                                           └──────────────────┬────────────────┘
                      │                                        │ (maps to fields in)
      ┌───────────────┘                                        │
      │    ┌──────────────────────┐                            │
      │    │    ReportingWeek     │                            │
      │    ├──────────────────────┤                            │
      │    │ id                   │                            │
      │    │ week_start_date      │                            │
      │    │ week_number          │                            │
      │    │ year                 │                            │
      │    └──────────┬───────────┘                            │
      │               │                                        │
      └───────┐ ┌─────┘                                        │
              ▼ ▼                                              │
   ┌──────────────────────────┐◀ - - - - - - - - - - - - - - -┘
   │    SellThroughRecord     │
   ├──────────────────────────┤
   │ id                       │
   │ retailer_product_id      │
   │ reporting_week_id        │
   │ region                   │
   │ units_sold               │
   │ dollar_sales             │
   │ avg_retail_price         │
   │ soh                      │
   │ sit                      │
   │ dc_soh                   │
   │ soo                      │
   │ store_count_with_soh     │
   │ in_stock_pct             │
   └──────────────────────────┘

┌──────────────────────────────────────────┐
│              DataImport                  │
├──────────────────────────────────────────┤
│ id                                       │
│ retailer_id       ──────────> Retailer   │
│ reporting_week_id ──────────> ReportingWeek │
│ source_file                              │
│ imported_at                              │
│ status                                   │
└──────────────────────────────────────────┘
```
