package main

import (
	"database/sql"
	"log"
	"net/http"
	"strconv"
	"time"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	_ "github.com/mattn/go-sqlite3"
)

type Todo struct {
	ID        int       `json:"id"`
	Title     string    `json:"title"`
	Done      bool      `json:"done"`
	Priority  int       `json:"priority"`
	CreatedAt time.Time `json:"created_at"`
}

var db *sql.DB

func initDB() {
	var err error
	db, err = sql.Open("sqlite3", "./todos.db")
	if err != nil {
		log.Fatal(err)
	}

	_, err = db.Exec(`
		CREATE TABLE IF NOT EXISTS todos (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			title TEXT NOT NULL,
			done BOOLEAN DEFAULT FALSE,
			priority INTEGER DEFAULT 2,
			created_at DATETIME DEFAULT CURRENT_TIMESTAMP
		)
	`)
	if err != nil {
		log.Fatal(err)
	}
}

func getTodos(c *gin.Context) {
	rows, err := db.Query("SELECT id, title, done, priority, created_at FROM todos ORDER BY created_at DESC")
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	defer rows.Close()

	var todos []Todo
	for rows.Next() {
		var t Todo
		if err := rows.Scan(&t.ID, &t.Title, &t.Done, &t.Priority, &t.CreatedAt); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		todos = append(todos, t)
	}
	if todos == nil {
		todos = []Todo{}
	}
	c.JSON(http.StatusOK, todos)
}

func createTodo(c *gin.Context) {
	var input struct {
		Title    string `json:"title" binding:"required"`
		Priority int    `json:"priority"`
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "タイトルは必須です"})
		return
	}

	result, err := db.Exec("INSERT INTO todos (title, priority) VALUES (?, ?)", input.Title, input.Priority)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	id, _ := result.LastInsertId()
	var t Todo
	db.QueryRow("SELECT id, title, done, priority, created_at FROM todos WHERE id = ?", id).
		Scan(&t.ID, &t.Title, &t.Done, &t.Priority, &t.CreatedAt)

	c.JSON(http.StatusCreated, t)
}

func updateTodo(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "無効なIDです"})
		return
	}

	var input struct {
		Title    *string `json:"title"`
		Done     *bool   `json:"done"`
		Priority *int    `json:"priority"`
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if input.Title != nil {
		db.Exec("UPDATE todos SET title = ? WHERE id = ?", *input.Title, id)
	}
	if input.Done != nil {
		db.Exec("UPDATE todos SET Done = ? WHERE id = ?", *input.Done, id)
	}
	if input.Priority != nil {
		db.Exec("UPDATE todos SET priority = ? WHERE id = ?", *input.Priority, id)
	}

	var t Todo
	err = db.QueryRow("SELECT id, title, done, priority, created_at FROM todos WHERE id = ?", id).
		Scan(&t.ID, &t.Title, &t.Done, &t.Priority, &t.CreatedAt)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Todoが見つかりません"})
		return
	}

	c.JSON(http.StatusOK, t)
}

func deleteTodo(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "無効なIDです"})
		return
	}

	result, err := db.Exec("DELETE FROM todos WHERE id = ?", id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	rows, _ := result.RowsAffected()
	if rows == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "Todoが見つかりません"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "削除しました"})
}

func main() {
	initDB()
	defer db.Close()

	r := gin.Default()
	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:5173"},
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
	}))

	api := r.Group("/api")
	{
		api.GET("/todos", getTodos)
		api.POST("/todos", createTodo)
		api.PUT("/todos/:id", updateTodo)
		api.DELETE("/todos/:id", deleteTodo)
	}

	log.Println("🚀 Server running on http://localhost:8080")
	r.Run(":8080")
}
