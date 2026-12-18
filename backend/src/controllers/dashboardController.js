import { getDashboardSummary } from '../services/dashboardService.js';

export async function getSummary(req, res) {
    try {
        const summary = await getDashboardSummary();

        res.status(200).json(summary);
    } catch (error) {
        console.error('Dashboard API Error:', error);

        res.status(500).json({
            message: 'Failed to retrieve dashboard summary'
        });
    }
}
