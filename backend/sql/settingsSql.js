/**
 * Settings key/value store — backed by the new `settings` table
 * (see database_changes.sql). Resolves the missing "settings API" gap.
 */

const selectAllSettings = `
    SELECT setting_id, setting_key, setting_value, description, updated_at
    FROM settings
    ORDER BY setting_key ASC
`;

const selectSettingByKey = `
    SELECT setting_id, setting_key, setting_value, description, updated_at
    FROM settings
    WHERE setting_key = ?
`;

const upsertSetting = `
    INSERT INTO settings (setting_key, setting_value, description)
    VALUES (?, ?, ?)
    ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), description = VALUES(description)
`;

const deleteSetting = 'DELETE FROM settings WHERE setting_key = ?';

const settingsSql = {
    selectAllSettings,
    selectSettingByKey,
    upsertSetting,
    deleteSetting,
};

export { settingsSql };
