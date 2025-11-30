import { calculateCharges } from './utils/charges.js';

const scenarios = [
    {
        name: 'Normal Delivery (Equity)',
        trade: {
            qty: 100,
            buy_price: 100,
            sell_price: 110,
            trade_type: 'normal'
        }
    },
    {
        name: 'Intraday (Equity)',
        trade: {
            qty: 100,
            buy_price: 100,
            sell_price: 101,
            trade_type: 'intraday'
        }
    },
    {
        name: 'F&O Options',
        trade: {
            qty: 100,
            buy_price: 100,
            sell_price: 110,
            trade_type: 'fno'
        }
    }
];

console.log('--- Verifying Charge Calculations ---\n');

scenarios.forEach(scenario => {
    console.log(`Scenario: ${scenario.name}`);
    const result = calculateCharges(scenario.trade);
    console.log('Input:', JSON.stringify(scenario.trade));
    console.log('Output:', JSON.stringify(result, null, 2));
    console.log('-----------------------------------\n');
});
