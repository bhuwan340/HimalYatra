/**
 * Dynamic WHERE / ORDER BY builders for the filterable list endpoints.
 *
 * Resolves the "missing API report" items:
 *   - Combined filters (city + category + price category + rating + name)
 *   - Sorting (sort / order query params)
 * Each builder returns the SQL strings plus the parameter arrays; the
 * repository executes the list query and the COUNT(*) query together so
 * every list response carries `total` (pagination metadata).
 */

const SORTABLE = {
    hotels: ['name', 'city', 'rating', 'min_price', 'max_price', 'hotel_category', 'price_category'],
    places: ['name', 'city', 'rating', 'category'],
    busStops: ['name', 'city'],
};

const clean = (value) => (value === undefined || value === null ? '' : String(value).trim());

const parseLimitOffset = (q, defaultLimit = 10, maxLimit = 100) => {
    const limit = parseInt(q.limit, 10);
    const offset = parseInt(q.offset, 10);
    return {
        limit: Number.isInteger(limit) && limit > 0 ? Math.min(limit, maxLimit) : defaultLimit,
        offset: Number.isInteger(offset) && offset > 0 ? offset : 0,
    };
};

const parseSort = (q, sortable, defaultSort = 'rating') => {
    const sort = clean(q.sort) || defaultSort;
    const order = clean(q.order).toLowerCase() === 'asc' ? 'ASC' : 'DESC';
    return { sortCol: sortable.includes(sort) ? sort : defaultSort, order };
};

const countSql = (table, where) => `SELECT COUNT(*) AS total FROM ${table} ${where}`;

/* ── Hotels ──────────────────────────────────────────────────────────────── */
export const buildHotelFilters = (q) => {
    const conditions = [];
    const params = [];

    const city = clean(q.city);
    const category = clean(q.hotel_category);
    const priceCategory = clean(q.price_category);
    const name = clean(q.name);
    const minRating = q.min_rating;

    if (city) { conditions.push('city = ?'); params.push(city); }
    if (category) { conditions.push('hotel_category = ?'); params.push(category); }
    if (priceCategory) { conditions.push('price_category = ?'); params.push(priceCategory); }
    if (minRating !== undefined && minRating !== null && minRating !== '') {
        conditions.push('rating >= ?');
        params.push(Number(minRating));
    }
    if (name) { conditions.push('name LIKE ?'); params.push(`%${name}%`); }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const { sortCol, order } = parseSort(q, SORTABLE.hotels);
    const { limit, offset } = parseLimitOffset(q);
    const fullParams = [...params, limit, offset];

    return {
        where,
        params,
        limit,
        offset,
        listSql: `SELECT * FROM hotels ${where} ORDER BY ${sortCol} ${order} LIMIT ? OFFSET ?`,
        countSql: countSql('hotels', where),
        fullParams,
    };
};

/* ── Places (table name is `place`) ──────────────────────────────────────── */
export const buildPlaceFilters = (q) => {
    const conditions = [];
    const params = [];

    const city = clean(q.city);
    const category = clean(q.category);
    const name = clean(q.name);
    const minRating = q.min_rating;

    if (city) { conditions.push('city = ?'); params.push(city); }
    if (category) { conditions.push('category = ?'); params.push(category); }
    if (minRating !== undefined && minRating !== null && minRating !== '') {
        conditions.push('rating >= ?');
        params.push(Number(minRating));
    }
    if (name) { conditions.push('name LIKE ?'); params.push(`%${name}%`); }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const { sortCol, order } = parseSort(q, SORTABLE.places);
    const { limit, offset } = parseLimitOffset(q);
    const fullParams = [...params, limit, offset];

    return {
        where,
        params,
        limit,
        offset,
        listSql: `SELECT * FROM place ${where} ORDER BY ${sortCol} ${order} LIMIT ? OFFSET ?`,
        countSql: countSql('place', where),
        fullParams,
    };
};

/* ── Bus stops ───────────────────────────────────────────────────────────── */
export const buildBusStopFilters = (q) => {
    const conditions = [];
    const params = [];

    const city = clean(q.city);
    const name = clean(q.name);

    if (city) { conditions.push('city = ?'); params.push(city); }
    if (name) { conditions.push('name LIKE ?'); params.push(`%${name}%`); }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const { sortCol, order } = parseSort(q, SORTABLE.busStops,"name");
    const { limit, offset } = parseLimitOffset(q);
    const fullParams = [...params, limit, offset];

    return {
        where,
        params,
        limit,
        offset,
        listSql: `SELECT * FROM bus_stop ${where} ORDER BY ${sortCol} ${order} LIMIT ? OFFSET ?`,
        countSql: countSql('bus_stop', where),
        fullParams,
    };
};
