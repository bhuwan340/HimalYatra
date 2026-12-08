const insertHotel=`INSERT INTO hotels(name,city,address,contact,latitude,longitude,
        description,website,hotel_category,price_category,min_price,max_price,rating)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;

const updateHotel=`UPDATE hotels SET name=?,city=?,address=?,contact=?,latitude=?,longitude=?,
        description=?,website=?,hotel_category=?,price_category=?,min_price=?,max_price=?,rating=?
        WHERE hotel_id=?`;

const selectAllHotel='SELECT * FROM hotels ';

const selectHotelByCity='SELECT * FROM hotels WHERE city=? LIMIT ? OFFSET ?';

const selectHotelByCategory='SELECT * FROM hotels  WHERE hotel_category=?  LIMIT ? OFFSET ?';

const selectHotelByPriceCategory='SELECT * FROM hotels WHERE price_category=? LIMIT ? OFFSET ?';

const selectHotelByRating='SELECT * FROM hotels ORDER BY rating DESC LIMIT ? OFFSET ?';

const selectHotelById='SELECT * FROM hotels WHERE hotel_id=?';

const searchHotelByName='SELECT * FROM hotels WHERE name LIKE ? LIMIT ? OFFSET ?';

const deleteHotel='DELETE FROM hotels WHERE hotel_id=?';

const insertHotelImg=`
                INSERT INTO hotel_images
                (public_id,hotel_id, image_url)
                VALUES ?` //One ? include three Attribute i.e Image Data

const selectImgByHotelId=`SELECT * FROM hotel_images WHERE hotel_id=?`;

const selectHotelImgById=`SELECT * FROM hotel_images WHERE image_id=? AND hotel_id=?`;

const deleteHotelImg='DELETE FROM hotel_images WHERE image_id=? AND hotel_id=?'

const deleteHotelImgByHotelId='DELETE FROM hotel_images WHERE hotel_id=?'

const hotelSql={
    insertHotel,
    selectAllHotel,
    selectHotelById,
    selectHotelByCity,
    selectHotelByCategory,
    selectHotelByPriceCategory,
    selectHotelByRating,
    deleteHotel,
    insertHotelImg,
    selectImgByHotelId,
    selectHotelImgById,
    searchHotelByName,
    deleteHotelImg,
    deleteHotelImgByHotelId,
    updateHotel
}

export{hotelSql};
