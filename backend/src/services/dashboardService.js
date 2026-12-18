import {
    getDeviceSummary,
    getDevicesNeedingAttention
} from '../repositories/dashboardRepository.js';

export async function getDashboardSummary() {
    const [summary, needsAttention] = await Promise.all([
        getDeviceSummary(),
        getDevicesNeedingAttention()
    ]);

    return {
        totalDevices: Number(summary.totalDevices),
        online: Number(summary.online),
        warning: Number(summary.warning),
        offline: Number(summary.offline),
        needsAttention
    };
}
