const fs = require('fs');
const Papa = require('papaparse');

// helper functions copied/adapted from VoteChart component
function checkForSummary(row) {
    return row.answer && row.answer.indexOf('Summary') > -1;
}

function checkForData(row) {
    if (typeof row.percentage === 'string' && row.percentage.indexOf('%') > -1) {
        return true;
    }
    if (row.count != null && row.count !== '') {
        return true;
    }
    return false;
}

function getQuestions(data) {
    let questions = [];
    let isQuestion = false;
    let isAnswer = false;
    let questionsObj = {};
    let count = 0;

    data.forEach(row => {
        if (isQuestion) {
            let questionObj = {
                question: row.answer,
                labels: Object.keys(row),
                data: []
            };
            questionsObj[`question${count}`] = questionObj;
            isAnswer = true;
            isQuestion = false;
            count++;
        }

        if (checkForSummary(row)) {
            isQuestion = true;
            isAnswer = false;
        }

        if (isAnswer && checkForData(row)) {
            questionsObj[`question${count - 1}`].data.push(row);
        }
    });

    return questionsObj;
}

function processData2(data) {
    const filtered = [];
    try {
        const keys = Object.keys(data[0] || {});
        data.forEach((itm) => {
            const { [keys[0]]: count, [keys[1]]: answer, [keys[2]]: percentage } = itm;
            const newObj = { answer, count, percentage };
            if (newObj.answer) {
                filtered.push(newObj);
            }
        });
        return filtered;
    } catch (err) {
        return [];
    }
}

/**
 * Given an array of rows (parsed CSV) produce an array of Chart.js config objects.
 */
function buildChartConfigs(parsedArray) {
    const filtered = processData2(parsedArray);
    const questions = getQuestions(filtered);
    const votingCharts = [];
    const questionKeys = Object.keys(questions);

    questionKeys.forEach((qKey) => {
        const q = questions[qKey];
        if (q) {
            const labels = [];
            const count = [];

            q.data.forEach((itm) => {
                labels.push(itm.answer);
                count.push(parseInt(itm.count, 10));
            });

            const chartData = {
                labels,
                datasets: [
                    {
                        label: q.question,
                        data: count,
                        borderColor: 'rgb(255, 99, 132)',
                        backgroundColor: 'rgba(255, 99, 132, 0.5)',
                    },
                ],
            };

            votingCharts.push(chartData);
        }
    });

    return votingCharts;
}

/**
 * Parse CSV text (string) and return Chart.js configuration array.
 * @param {string} csvText
 * @returns {Promise<Array>} resolves to array of chart configurations
 */
function csvToChartConfig(csvText) {
    return new Promise((resolve, reject) => {
        Papa.parse(csvText, {
            header: true,
            skipEmptyLines: true,
            complete: (results) => {
                try {
                    const configs = buildChartConfigs(results.data);
                    resolve(configs);
                } catch (err) {
                    reject(err);
                }
            },
            error: (err) => reject(err),
        });
    });
}

/**
 * Read a CSV file from disk and produce Chart.js configuration.
 * @param {string} filePath
 * @returns {Promise<Array>}
 */
async function csvFileToChartConfig(filePath) {
    const csv = fs.readFileSync(filePath, 'utf8');
    return csvToChartConfig(csv);
}

module.exports = {
    csvToChartConfig,
    csvFileToChartConfig,
};
