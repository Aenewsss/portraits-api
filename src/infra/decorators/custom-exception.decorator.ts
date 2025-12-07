import { applyDecorators } from '@nestjs/common';
import {
    ApiOkResponse,
    ApiExtraModels,
    getSchemaPath,
    ApiBadRequestResponse,
    ApiCreatedResponse,
    ApiUnauthorizedResponse,
    ApiForbiddenResponse,
    ApiConflictResponse,
    ApiBearerAuth,
    ApiUnsupportedMediaTypeResponse,
    ApiPayloadTooLargeResponse,
    ApiNotFoundResponse,
    ApiInternalServerErrorResponse,
} from '@nestjs/swagger';

/**
 * Decorator function for defining a custom OK response in Swagger/OpenAPI documentation.
 * @param {object} options - Configuration options for the OK response.
 * @param {any} options.type - The type of the response data.
 * @param {string} [options.description] - The description of the OK response.
 */
export const ApiCustomOkResponse = (options: { type: any; description?: string }) => {
    const schema = options.type.message
        ? {
            type: 'object',
            properties: {
                message: {
                    type: 'string',
                    example: options.type.message,
                },
            },
        }
        : {
            type: 'object',
            $ref: getSchemaPath(options?.type),
        };

    return applyDecorators(
        ApiExtraModels(options?.type),
        ApiOkResponse({
            description: options?.description || 'Ok',
            schema,
        }),
    );
};

/**
 * Decorator function for defining a custom Created response in Swagger/OpenAPI documentation.
 * @param {object} options - Configuration options for the Created response.
 * @param {any} options.type - The type of the response data.
 * @param {string} [options.description='Created'] - The description of the Created response.
 */
export const ApiCustomCreatedResponse = (options: { type: any; description?: string }) => {
    const schema = options.type.message
        ? {
            type: 'object',
            properties: {
                message: {
                    type: 'string',
                    example: options.type.message,
                },
            },
        }
        : {
            type: 'object',
            $ref: getSchemaPath(options?.type),
        };
    return applyDecorators(
        ApiExtraModels(options?.type),
        ApiCreatedResponse({
            description: options?.description || 'Ok',
            schema,
        }),
    );
};

/**
 * Decorator function for defining a custom Bad request response in Swagger/OpenAPI documentation.
 * @param {object} [options] - Optional configuration options.
 * @param {string} [options.message='Bad request'] - The bad request message to be included in the response schema.
 * @param {string} [options.description='Bad request'] - The description of the Bad request response.
 */
export const ApiCustomBadRequestResponse = (options?: { message?: string; description?: string }) => {
    return applyDecorators(
        ApiBadRequestResponse({
            description: options?.description || 'Bad request',
            schema: {
                type: 'object',
                properties: {
                    statusCode: {
                        type: 'number',
                        default: 400,
                    },
                    message: {
                        type: 'array',
                        default: options?.message ? [options.message] : ['Bad request'],
                    },
                    error: {
                        type: 'string',
                        default: 'Bad request',
                    },
                },
            },
        }),
    );
};

/**
 * Decorator function for defining a custom Unauthorized request response in Swagger/OpenAPI documentation.
 * @param {object} [options] - Optional configuration options.
 * @param {string} [options.message='Unauthorized'] - The unauthorized message to be included in the response schema.
 * @param {string} [options.description='Unauthorized'] - The description of the unauthorized request response.
 */
export const ApiCustomUnauthorizedResponse = (options?: { message?: string; description?: string }) => {
    return applyDecorators(
        ApiBearerAuth(),
        ApiUnauthorizedResponse({
            description: options?.description || 'Unauthorized',
            schema: {
                type: 'object',
                properties: {
                    statusCode: {
                        type: 'number',
                        default: 401,
                    },
                    message: {
                        type: 'array',
                        default: options?.message ? [options.message] : ['Unauthorized'],
                    },
                    error: {
                        type: 'string',
                        default: 'Unauthorized',
                    },
                },
            },
        }),
    );
};

/**
 * Decorator function for defining a custom Forbidden request response in Swagger/OpenAPI documentation.
 * @param {object} [options] - Optional configuration options.
 * @param {string} [options.message='Forbidden resource'] - The forbidden message to be included in the response schema.
 * @param {string} [options.description='Forbidden request'] - The description of the forbidden request response.
 */
export const ApiCustomForbiddenResponse = (options?: { message?: string; description?: string }) => {
    return applyDecorators(
        ApiForbiddenResponse({
            description: options?.description || 'Forbidden request',
            schema: {
                type: 'object',
                properties: {
                    statusCode: {
                        type: 'number',
                        default: 403,
                    },
                    message: {
                        type: 'array',
                        default: options?.message ? [options.message] : ['Forbidden resource'],
                    },
                    error: {
                        type: 'string',
                        default: 'Forbidden',
                    },
                },
            },
        }),
    );
};

/**
 * Decorator function for defining a custom Not found request response in Swagger/OpenAPI documentation.
 * @param {object} [options] - Optional configuration options.
 * @param {string} [options.message='Not found exception'] - The not found message to be included in the response schema.
 * @param {string} [options.description='Not found exception'] - The description of the not found request response.
 */
export const ApiCustomNotFoundResponse = (options?: { message?: string; description?: string }) => {
    return applyDecorators(
        ApiNotFoundResponse({
            description: options?.description || 'Not found exception',
            schema: {
                type: 'object',
                properties: {
                    statusCode: {
                        type: 'number',
                        default: 404,
                    },
                    message: {
                        type: 'array',
                        default: options?.message ? [options.message] : ['Not found exception'],
                    },
                    error: {
                        type: 'string',
                        default: 'Not found',
                    },
                },
            },
        }),
    );
};

/**
 * Decorator function for defining a custom Conflict request response in Swagger/OpenAPI documentation.
 * @param {object} [options] - Optional configuration options.
 * @param {string} [options.message='Conflict exception'] - The conflict message to be included in the response schema.
 * @param {string} [options.description='Conflict exception'] - The description of the conflict request response.
 */
export const ApiCustomConflictResponse = (options?: { message?: string; description?: string }) => {
    return applyDecorators(
        ApiConflictResponse({
            description: options?.description || 'Conflict exception',
            schema: {
                type: 'object',
                properties: {
                    statusCode: {
                        type: 'number',
                        default: 409,
                    },
                    message: {
                        type: 'array',
                        default: options?.message ? [options.message] : ['Conflict exception'],
                    },
                    error: {
                        type: 'string',
                        default: 'Conflict',
                    },
                },
            },
        }),
    );
};

/**
 * Decorator function for defining a custom Unsupported Media Type request response in Swagger/OpenAPI documentation.
 * @param {object} [options] - Optional configuration options.
 * @param {string} [options.message='Unsupported Media Type exception'] - The unsupported media type exception message to be included in the response schema.
 * @param {string} [options.description='Unsupported Media Type exception exception'] - The description of the unsupported media type exception request response.
 */
export const ApiCustomUnsupportedMediaTypeResponse = (options?: { message?: string; description?: string }) => {
    return applyDecorators(
        ApiUnsupportedMediaTypeResponse({
            description: options?.description || 'Unsupported Media Type',
            schema: {
                type: 'object',
                properties: {
                    message: {
                        type: 'string',
                        default: options?.message || 'File type is not matching: png, jpg, jpeg',
                    },
                    error: {
                        type: 'string',
                        default: 'Unsupported Media Type',
                    },
                    statusCode: {
                        type: 'number',
                        default: 415,
                    },
                },
            },
        }),
    );
};

/**
 * Decorator function for defining a custom Payload too large request response in Swagger/OpenAPI documentation.
 * @param {object} [options] - Optional configuration options.
 * @param {string} [options.message='Payload too large exception'] - The payload too large exception message to be included in the response schema.
 * @param {string} [options.description='Payload too large exception exception'] - The description of the payload too large exception request response.
 */
export const ApiCustomPayloadTooLargeResponse = (options?: { message?: string; description?: string }) => {
    return applyDecorators(
        ApiPayloadTooLargeResponse({
            description: options?.description || 'Payload Too Large',
            schema: {
                type: 'object',
                properties: {
                    message: {
                        type: 'string',
                        default: options?.message || 'File too large',
                    },
                    error: {
                        type: 'string',
                        default: 'Payload Too Large',
                    },
                    statusCode: {
                        type: 'number',
                        default: 413,
                    },
                },
            },
        }),
    );
};

/**
 * Decorator for defining a custom Internal Server Error response in Swagger/OpenAPI documentation.
 * @param {object} [options] - Optional configuration options.
 * @param {string} [options.message='Internal Server Error'] - The error message to be included in the response schema.
 * @param {string} [options.description='Internal Server Error'] - The description of the Internal Server Error response.
 */
export const ApiCustomInternalServerErrorResponse = (options?: { message?: string; description?: string }) => {
    return applyDecorators(
        ApiInternalServerErrorResponse({
            description: options?.description || 'Internal Server Error',
            schema: {
                type: 'object',
                properties: {
                    message: {
                        type: 'string',
                        default: options?.message || 'Internal Server Error',
                    },
                    error: {
                        type: 'string',
                        default: 'Internal Server Error',
                    },
                    statusCode: {
                        type: 'number',
                        default: 500,
                    },
                },
            },
        }),
    );
};
