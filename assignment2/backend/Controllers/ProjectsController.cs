using Backend.Data;
using Backend.DTOs;
using Backend.Models;
using Backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ProjectsController : ControllerBase
    {
        private readonly AppDbContext _db;

        public ProjectsController(AppDbContext db)
        {
            _db = db;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<ProjectResponse>>> GetProjects()
        {
            var userId = JwtService.GetUserIdFromClaims(User);
            if (userId == null) return Unauthorized();

            var projects = await _db.Projects
                .Where(p => p.OwnerId == userId)
                .OrderByDescending(p => p.CreatedAt)
                .Select(p => new ProjectResponse
                {
                    Id = p.Id,
                    Title = p.Title,
                    Description = p.Description,
                    CreatedAt = p.CreatedAt
                })
                .ToListAsync();
            return Ok(projects);
        }

        [HttpPost]
        public async Task<ActionResult<ProjectResponse>> CreateProject([FromBody] CreateProjectRequest request)
        {
            if (!ModelState.IsValid) return ValidationProblem(ModelState);
            var userId = JwtService.GetUserIdFromClaims(User);
            if (userId == null) return Unauthorized();

            var project = new Project
            {
                Title = request.Title,
                Description = request.Description,
                OwnerId = userId.Value
            };

            _db.Projects.Add(project);
            await _db.SaveChangesAsync();

            var response = new ProjectResponse
            {
                Id = project.Id,
                Title = project.Title,
                Description = project.Description,
                CreatedAt = project.CreatedAt
            };
            return CreatedAtAction(nameof(GetProjectTasks), new { id = project.Id }, response);
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteProject(int id)
        {
            var userId = JwtService.GetUserIdFromClaims(User);
            if (userId == null) return Unauthorized();

            var project = await _db.Projects.FirstOrDefaultAsync(p => p.Id == id && p.OwnerId == userId);
            if (project == null) return NotFound();

            _db.Projects.Remove(project);
            await _db.SaveChangesAsync();
            return NoContent();
        }

        [HttpGet("{id:int}/tasks")]
        public async Task<ActionResult<IEnumerable<TaskItem>>> GetProjectTasks(int id)
        {
            var userId = JwtService.GetUserIdFromClaims(User);
            if (userId == null) return Unauthorized();

            var exists = await _db.Projects.AnyAsync(p => p.Id == id && p.OwnerId == userId);
            if (!exists) return NotFound();

            var tasks = await _db.Tasks.Where(t => t.ProjectId == id).OrderBy(t => t.IsCompleted).ThenBy(t => t.Id).ToListAsync();
            return Ok(tasks);
        }

        [HttpPost("{id:int}/tasks")]
        public async Task<ActionResult<TaskItem>> CreateTask(int id, [FromBody] CreateTaskRequest request)
        {
            if (!ModelState.IsValid) return ValidationProblem(ModelState);
            var userId = JwtService.GetUserIdFromClaims(User);
            if (userId == null) return Unauthorized();

            var exists = await _db.Projects.AnyAsync(p => p.Id == id && p.OwnerId == userId);
            if (!exists) return NotFound();

            var task = new TaskItem
            {
                Title = request.Title,
                DueDate = request.DueDate,
                ProjectId = id
            };
            _db.Tasks.Add(task);
            await _db.SaveChangesAsync();
            return Created($"/api/tasks/{task.Id}", task);
        }
    }
}

