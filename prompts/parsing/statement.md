# Financial Statement Parsing Prompt

This is a financial statement (pension, ISA, investment, etc.). Focus on extracting:

- Product type and provider
- Current value
- Charges and fees
- Key features or guarantees
- Performance information if available

## Key Extraction Guidelines

1. **Product Details**:
   - Provider name
   - Product type (SIPP, ISA, pension, investment account)
   - Policy/account number
   - Start date

2. **Valuation**:
   - Current fund value
   - Valuation date
   - Unit holdings if applicable
   - Transfer value (may differ from fund value)

3. **Charges**:
   - Annual management charge (AMC)
   - Platform fee
   - Fund charges (OCF/TER)
   - Any exit charges or penalties

4. **Features & Guarantees**:
   - Guaranteed annuity rates (GARs)
   - Protected tax-free cash
   - Death benefits
   - Any other valuable guarantees

5. **Performance**:
   - Historical returns if shown
   - Benchmark comparisons
   - Fund allocation

6. **Important Dates**:
   - Selected retirement date
   - Pension access age
   - Guarantee expiry dates
