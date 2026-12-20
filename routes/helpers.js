// Small helpers shared by the routes for search, filtering, and pagination

// Reads ?page= and ?limit= from the query string.
// With neither one, everything is returned (no pagination).
const getPagination = (query) => {
    if (query.page === undefined && query.limit === undefined) {
        return { options: {} };
    }

    const page = query.page === undefined ? 1 : Number(query.page);
    const limit = query.limit === undefined ? 10 : Number(query.limit);

    if (!Number.isInteger(page) || page < 1) {
        return { error: 'page must be a positive whole number' };
    }
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
        return { error: 'limit must be a whole number from 1 to 100' };
    }

    return { page, limit, options: { limit, offset: (page - 1) * limit } };
};

// Adds page and limit to a list response when pagination was used
const pageInfo = (pagination) => {
    return pagination.page ? { page: pagination.page, limit: pagination.limit } : {};
};

// Checks a date written as YYYY-MM-DD (like 2026-12-20)
const isValidDate = (value) => {
    return /^\d{4}-\d{2}-\d{2}$/.test(value) && !isNaN(new Date(value).getTime());
};

// Start and end of a day (in UTC) for filtering by date
const dayRange = (value) => {
    const start = new Date(`${value}T00:00:00.000Z`);
    const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
    return { start, end };
};

module.exports = { getPagination, pageInfo, isValidDate, dayRange };
