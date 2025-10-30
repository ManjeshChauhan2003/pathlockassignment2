using System.ComponentModel.DataAnnotations;

namespace Backend.DTOs
{
    public class CreateTaskRequest
    {
        [Required, MinLength(1), MaxLength(200)]
        public string Title { get; set; } = string.Empty;

        public DateTime? DueDate { get; set; }
    }

    public class UpdateTaskRequest
    {
        [Required, MinLength(1), MaxLength(200)]
        public string Title { get; set; } = string.Empty;
        public DateTime? DueDate { get; set; }
        public bool IsCompleted { get; set; }
    }
}

