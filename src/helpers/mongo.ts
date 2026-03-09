export const mongoURI = () => {
    const user = process.env.DATABASE_USER;
    const password = process.env.DATABASE_PASSWORD;
    const name = process.env.DATABASE_NAME;
    const port = process.env.DATABASE_PORT || 27017;
    const host = process.env.DATABASE_HOST || 'localhost';

    return `mongodb://${user}:${password}@${host}:${port}/${name}?authSource=admin`;
}