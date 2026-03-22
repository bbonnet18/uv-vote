import './App.css';
import { Container, Row, Spinner } from "react-bootstrap";
import { useEffect, useState } from 'react';
import axios from "axios";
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
    const [error, setError] = useState(false);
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

    const getChartData = async (surveyId) => {
        try{
            const response = await axios.get(`${config.apiBaseUrl}/stats/parse-multiple/${surveyId}Stats.csv`);
            const chartData = response.data; 
            const questions = chartData.questions || [];
            setError(false);
            setVoteCharts(questions);
            setLoading(false);
        }catch(err){
            setError(true);
            setLoading(false);
        }
    }




    return (
        <Container className="vote-chart" >
            {loading ? (<div className="comment-loading loading-centered"><Spinner animation="border" role="status" className='loading-spinner'> <span className="visually-hidden">Loading...</span></Spinner></div>) : (
                <Row>
                    {voteCharts && voteCharts.length ? (
                        voteCharts.map((voteChart, ind) => {
                            return (<><h4>{voteChart.questionText}</h4>
                             <Bar key={`chart-${ind}`} data={voteChart.chartData} options={options} />
                            </>)
                        })) : (<span>No votes</span>)
                    }
                    {error && <div className="chart-error">
                            <img src="/emoji-frown.svg" alt="Error loading chart" style={{ width: '50px', height: '50px' }} />
                        <div >Error loading chart data!</div></div>}
                </Row>
            )
            }
        </Container>
    );
}

export default VoteChart;