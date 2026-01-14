import axios from 'axios';

const API_Base = 'http://localhost:8000/api';

export interface SummaryData {
    type: 'weekly' | 'monthly';
    date: string;
    content: string;
}

export const fetchLatestWeekly = async (): Promise<SummaryData> => {
    const response = await axios.get(`${API_Base}/latest-weekly`);
    return response.data;
};

export interface BigUpdate {
    category: string;
    title: string;
    description: string;
    link: string;
    date: string;
    quarter?: string;
}

export const fetchBigUpdates = async (): Promise<BigUpdate[]> => {
    const response = await axios.get(`${API_Base}/big-updates`);
    return response.data;
};
