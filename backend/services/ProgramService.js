const ProgramRepository = require('../repositories/ProgramRepository');

const ProgramService = {
  async createProgram(data) {
    try {
      const program = await ProgramRepository.create(data);
      return program;
    } catch (error) {
      if (error.name === 'SequelizeUniqueConstraintError') {
        const conflictError = new Error('A program with this name already exists');
        conflictError.statusCode = 409;
        throw conflictError;
      }
      throw error;
    }
  },

  async updateProgram(id, data) {
    const existing = await ProgramRepository.findById(id);

    if (!existing) {
      const error = new Error('Program not found');
      error.statusCode = 404;
      throw error;
    }

    const updated = await ProgramRepository.update(id, data);
    return updated;
  },

  async getProgram(id) {
    const program = await ProgramRepository.findById(id);

    if (!program) {
      const error = new Error('Program not found');
      error.statusCode = 404;
      throw error;
    }

    return program;
  },

  async listPrograms(filters) {
    const programs = await ProgramRepository.findAll(filters);
    return programs;
  },

  async deleteProgram(id) {
    const existing = await ProgramRepository.findById(id);

    if (!existing) {
      const error = new Error('Program not found');
      error.statusCode = 404;
      throw error;
    }

    const archived = await ProgramRepository.destroy(id);
    return archived;
  },
};

module.exports = ProgramService;
