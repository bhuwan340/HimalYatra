import { settingsOpe } from '../repository/settingsRepository.js';
import { errorResponse, successResponse } from '../services/response.js';

/**
 * Settings API — resolves the missing "settings" gap.
 * Backed by the new `settings` table (see database_changes.sql).
 */

const getSettings = async (_req, res) => {
    try {
        const settings = await settingsOpe.selectAllSettingsOpe();
        const map = {};
        settings.forEach((s) => { map[s.setting_key] = s.setting_value; });
        return successResponse(res, 200, 'Settings fetched successfully', { settings, map });
    } catch (err) {
        console.error(err);
        return errorResponse(res, 500, 'Failed to fetch settings', 'FETCH_SETTINGS_FAILED');
    }
};

const updateSetting = async (req, res) => {
    const settingKey = String(req.params.setting_key || '').trim();
    const { value, description } = req.body;
    if (!settingKey || value === undefined) {
        return errorResponse(res, 400, 'setting_key and value are required', 'MISSING_SETTING_FIELDS');
    }
    try {
        await settingsOpe.upsertSettingOpe(settingKey, String(value), description);
        const setting = await settingsOpe.selectSettingByKeyOpe(settingKey);
        return successResponse(res, 200, 'Setting saved successfully', setting);
    } catch (err) {
        console.error(err);
        return errorResponse(res, 500, 'Failed to save setting', 'SETTING_UPDATE_FAILED');
    }
};

const deleteSetting = async (req, res) => {
    const settingKey = String(req.params.setting_key || '').trim();
    try {
        const result = await settingsOpe.deleteSettingOpe(settingKey);
        if (result.affectedRows === 0) return errorResponse(res, 404, 'Setting not found', 'SETTING_NOT_FOUND');
        return successResponse(res, 200, 'Setting deleted successfully', { setting_key: settingKey });
    } catch (err) {
        console.error(err);
        return errorResponse(res, 500, 'Failed to delete setting', 'SETTING_DELETE_FAILED');
    }
};

const settingsController = { getSettings, updateSetting, deleteSetting };

export { settingsController };
