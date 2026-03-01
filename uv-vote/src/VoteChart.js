import './App.css';
import { Container, Row, Spinner } from "react-bootstrap";
import { useEffect, useState } from 'react';
import axios from "axios";
//import { csvToChartConfig } from './utils/csvChartConfig';
import config from './config';

import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import ChartDataLabels from 'chartjs-plugin-datalabels';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ChartDataLabels
);




function VoteChart(props) {
    const [voteCharts, setVoteCharts] = useState([]); // actual chart config data
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    const options = {
        indexAxis: 'y',
        elements: {
            bar: {
                borderWidth: 2,
            },
        },
        responsive: true,
        plugins: {
            legend: {
                position: 'top',
            },
            title: {
                display: true,
                text: 'U-Vote Results',
            },
            datalabels: {
                anchor: 'center',
                align: 'center',
                formatter: (value, context) => {
                    return `${value}`;
                }
            }
        },
    };


    useEffect(() => {
        const checkData = async () => {
            setLoading(true);
            if (props && props.surveyId)
                await getChartData(props.surveyId);
        }
        checkData();
    }, [])

    // csvData state is no longer used; processing happens in getCSVWithAxios
    // we can remove this effect entirely.

    // const getCSVData = async (surveyId) => {
    //     try {
    //         let myData = await getCSVWithAxios();
    //         setLoading(false);
    //     } catch (error) {
    //         console.error("Error loading CSV data:", error);
    //         setLoading(false);
    //     }
    // }

    // const getCSVWithAxios = async () => {
    //     try {
    //         // Replace with the actual path to your CSV file
    //         const response = await axios.get(`https://statistics.u-vote.us/${props.surveyId}Stats.csv`, {
    //             headers: {
    //                 "Accept": "text/csv"
    //             }
    //         });

    //         // Use shared helper to convert CSV text straight into chart configs
    //         const configs = await csvToChartConfig(response.data);
    //         setVoteCharts(configs);
    //         setLoading(false);
    //     } catch (err) {
    //         setError(err);
    //         setLoading(false);
    //     }
    // }

    const getChartData = async (surveyId) => {
        try{
            const response = await axios.get(`${config.apiBaseUrl}/stats/parse/${surveyId}Stats.csv`);
            const chartData = response.data;
            const currentCharts = [];
            currentCharts.push(chartData);     
            setVoteCharts(currentCharts);
            setLoading(false);
        }catch(err){
            setError(err);
            setLoading(false);
        }
    }




    return (
        <Container className="vote-chart" >
            {loading ? (<div className="comment-loading loading-centered"><Spinner animation="border" role="status" className='loading-spinner'> <span className="visually-hidden">Loading...</span></Spinner></div>) : (
                <Row>
                    {voteCharts && voteCharts.length ? (
                        voteCharts.map((voteChart, ind) => {
                            return (<><h4>{voteChart.question.text}</h4><Bar key={`chart-${ind}`} data={voteChart.chartData} options={options} /></>)
                        })) : (<span>No votes</span>)
                    }
                </Row>
            )
            }
        </Container>
    );
}

export default VoteChart;