"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { RatingStars } from "./rating-stars"
import { MessageSquare, Send, User, Star } from "lucide-react"

interface Review {
  id: string
  recipeId: number
  userName: string
  rating: number
  comment: string
  date: string
}

interface ReviewSystemProps {
  recipeId: number
  recipeTitle: string
}

export function ReviewSystem({ recipeId, recipeTitle }: ReviewSystemProps) {
  const [reviews, setReviews] = useState<Review[]>([])
  const [newReview, setNewReview] = useState({
    userName: "",
    rating: 0,
    comment: "",
  })
  const [showReviewForm, setShowReviewForm] = useState(false)

  useEffect(() => {
    loadReviews()
  }, [recipeId])

  const loadReviews = () => {
    const savedReviews = localStorage.getItem(`reviews-${recipeId}`)
    if (savedReviews) {
      setReviews(JSON.parse(savedReviews))
    }
  }

  const saveReviews = (updatedReviews: Review[]) => {
    localStorage.setItem(`reviews-${recipeId}`, JSON.stringify(updatedReviews))
    setReviews(updatedReviews)
  }

  const handleSubmitReview = () => {
    if (!newReview.userName.trim() || !newReview.comment.trim() || newReview.rating === 0) {
      return
    }

    const review: Review = {
      id: Date.now().toString(),
      recipeId,
      userName: newReview.userName.trim(),
      rating: newReview.rating,
      comment: newReview.comment.trim(),
      date: new Date().toLocaleDateString(),
    }

    const updatedReviews = [review, ...reviews]
    saveReviews(updatedReviews)

    setNewReview({ userName: "", rating: 0, comment: "" })
    setShowReviewForm(false)
  }

  const averageRating =
    reviews.length > 0 ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length : 0

  return (
    <div className="space-y-6">
      {/* Rating Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            Reviews & Ratings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-4">
            <div className="text-center">
              <div className="text-3xl font-bold">{averageRating.toFixed(1)}</div>
              <RatingStars rating={averageRating} readonly size="lg" />
              <div className="text-sm text-muted-foreground mt-1">
                {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
              </div>
            </div>
            <div className="flex-1">
              {[5, 4, 3, 2, 1].map((stars) => {
                const count = reviews.filter((r) => r.rating === stars).length
                const percentage = reviews.length > 0 ? (count / reviews.length) * 100 : 0
                return (
                  <div key={stars} className="flex items-center gap-2 text-sm">
                    <span className="w-3">{stars}</span>
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <div className="flex-1 bg-muted rounded-full h-2">
                      <div
                        className="bg-yellow-400 h-2 rounded-full transition-all"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="w-8 text-right">{count}</span>
                  </div>
                )
              })}
            </div>
          </div>

          <Button onClick={() => setShowReviewForm(!showReviewForm)} className="w-full">
            Write a Review
          </Button>
        </CardContent>
      </Card>

      {/* Review Form */}
      {showReviewForm && (
        <Card>
          <CardHeader>
            <CardTitle>Write Your Review</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Your Name</label>
              <Input
                placeholder="Enter your name"
                value={newReview.userName}
                onChange={(e) => setNewReview((prev) => ({ ...prev, userName: e.target.value }))}
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Rating</label>
              <RatingStars
                rating={newReview.rating}
                onRatingChange={(rating) => setNewReview((prev) => ({ ...prev, rating }))}
                size="lg"
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Your Review</label>
              <Textarea
                placeholder="Share your thoughts about this recipe..."
                value={newReview.comment}
                onChange={(e) => setNewReview((prev) => ({ ...prev, comment: e.target.value }))}
                rows={4}
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={handleSubmitReview} className="flex items-center gap-2">
                <Send className="w-4 h-4" />
                Submit Review
              </Button>
              <Button variant="outline" onClick={() => setShowReviewForm(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Reviews List */}
      {reviews.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">All Reviews</h3>
          {reviews.map((review) => (
            <Card key={review.id}>
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <Avatar>
                    <AvatarFallback>
                      <User className="w-4 h-4" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-medium">{review.userName}</span>
                      <RatingStars rating={review.rating} readonly size="sm" />
                      <span className="text-sm text-muted-foreground">{review.date}</span>
                    </div>
                    <p className="text-muted-foreground leading-relaxed">{review.comment}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
