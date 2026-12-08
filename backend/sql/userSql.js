const selectUserByEmail='SELECT * from users WHERE email=?';

const selectUserById='SELECT * from users WHERE id=?';

const insertUser='INSERT INTO users (name,country,email,password) VALUES (?,?,?,?)';

const updateUser='UPDATE users SET name=?, country=?, email=?, password=? WHERE id=?';

const updateUserPassword='UPDATE users SET password=? WHERE email=?';

const updateUserProfile='UPDATE users SET email=?, country=? WHERE id=?';

const deleteUser='DELETE FROM users WHERE id=?';

const insertOtp='INSERT INTO otp (otp_code,user_id) VALUES (?,?)';

const selectOtp='Select otp_code,created_at,expires_at FROM otp WHERE user_id=?';

const delOtp='DELETE FROM otp WHERE user_id=?';

const userSql={
    selectUserByEmail,
    selectUserById,
    insertUser,
    updateUser,
    deleteUser,
    selectOtp,
    insertOtp,
    delOtp,
    updateUserPassword,
    updateUserProfile
}

export{userSql};
