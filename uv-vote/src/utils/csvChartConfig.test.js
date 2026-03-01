const { csvToChartConfig } = require('./csvChartConfig');

const sampleCsv = `Number of records in this query:,1,,
Total records in survey:,1,,
Percentage of total:,100.00%,,
,,,
,,,
Summary for Q00,,,
Grade the current state of Arlington County Public Schools where 0 is poor and 5 is excellent. ,,,
Answer,Count,Percentage,Sum
1 (1),0,0.00%,0.00%
2 (2),0,0.00%,
3 (3),1,100.00%,100.00%
4 (4),0,0.00%,
5 (5),0,0.00%,0.00%
Sum (Answers),1,100.00%,100.00%
Number of cases,0,0.00%,
No answer,0,0.00%,0.00%
Not completed or Not displayed,0,0.00%,0.00%
Arithmetic mean,3,,
Standard deviation,0,,
`;

describe('csvChartConfig', () => {
    test('converts sample CSV to chart configs', async () => {
        const configs = await csvToChartConfig(sampleCsv);
        expect(Array.isArray(configs)).toBe(true);
        expect(configs.length).toBeGreaterThan(0);

        const first = configs[0];
        expect(first).toHaveProperty('labels');
        expect(first).toHaveProperty('datasets');
        expect(first.datasets[0]).toHaveProperty('data');
        expect(first.labels).toContain('1 (1)');
    });
});
