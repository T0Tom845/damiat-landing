import type { FastifyRequest } from 'fastify';

import type { MultipartFile } from '@fastify/multipart';



export interface ParsedPartnerLogoUpload {

  buffer: Buffer;

  mimetype: string;

  filename: string;

}



export async function parsePartnerMultipart(request: FastifyRequest): Promise<{

  fields: Record<string, string>;

  logo?: ParsedPartnerLogoUpload;

}> {

  const fields: Record<string, string> = {};

  let logo: ParsedPartnerLogoUpload | undefined;



  const parts = request.parts();

  for await (const part of parts) {

    if (part.type === 'file') {

      const filePart = part as MultipartFile;

      if (filePart.fieldname !== 'logo') {

        continue;

      }



      const buffer = await filePart.toBuffer();

      logo = {

        buffer,

        mimetype: filePart.mimetype,

        filename: filePart.filename,

      };

      continue;

    }



    fields[part.fieldname] = String(part.value);

  }



  return { fields, logo };

}


