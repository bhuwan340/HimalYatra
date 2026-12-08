import db from '../config/mysql.js';
import { settingsSql } from '../sql/settingsSql.js';

const settingsOpe = {
    async selectAllSettingsOpe() {
        const [rows] = await db.promise().query(settingsSql.selectAllSettings);
        return rows;
    },

    async selectSettingByKeyOpe(settingKey) {
        const [rows] = await db.promise().query(settingsSql.selectSettingByKey, [settingKey]);
        return rows[0] || null;
    },

    async upsertSettingOpe(settingKey, settingValue, description, connection) {
        const conn = connection || db.promise();
        const [result] = await conn.query(settingsSql.upsertSetting, [settingKey, settingValue, description || null]);
        return result;
    },

    async deleteSettingOpe(settingKey, connection) {
        const conn = connection || db.promise();
        const [result] = await conn.query(settingsSql.deleteSetting, [settingKey]);
        return result;
    },
};

export { settingsOpe };
